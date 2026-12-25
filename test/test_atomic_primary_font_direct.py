import hashlib
import importlib.util
import io
import pathlib
import tempfile
import time
import unittest
from email.message import Message
from unittest import mock

SPEC=importlib.util.spec_from_file_location("font_direct",pathlib.Path(__file__).with_name("atomic-primary-font-direct.py"))
F=importlib.util.module_from_spec(SPEC);SPEC.loader.exec_module(F)
class Response(io.BytesIO):
    def __init__(self,data,url,status=200,length=None,encoding=None):
        super().__init__(data);self._url=url;self.status=status;self.headers=Message()
        self.headers["Content-Length"]=str(len(data) if length is None else length)
        if encoding:self.headers["Content-Encoding"]=encoding
    def geturl(self):return self._url

class FontDirectTest(unittest.TestCase):
    def test_exact_bounded_bytes_and_foreign_envelope(self):
        data=b"synthetic-font-bytes";digest=hashlib.sha256(data).hexdigest();url=F.BASE+F.EXPECTED_PATH
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp);target=root/"good";F.transfer_exact(Response(data,url),target,url,len(data),digest,time.monotonic()+10);self.assertEqual(target.read_bytes(),data)
            for i,r in enumerate([Response(data,url+"?other"),Response(data,url,status=206),Response(data,url,length=len(data)+1),Response(data,url,encoding="gzip"),Response(data+b"x",url,length=len(data)),Response(data[:-1],url,length=len(data)),Response(b"x"*len(data),url)]):
                with self.assertRaises(F.FONT.FontError):F.transfer_exact(r,root/str(i),url,len(data),digest,time.monotonic()+10)
            with self.assertRaises(F.FONT.FontError):F.transfer_exact(Response(data,url),root/"expired",url,len(data),digest,time.monotonic()-1)
    def test_current_signed_pin_before_any_network(self):
        evidence={"schema":F.FONT.SCHEMA,"package":F.FONT.PACKAGE,"version":F.EXPECTED_VERSION,"architecture":"all","sha256":F.EXPECTED_SHA,"size":F.EXPECTED_SIZE,"filename":F.EXPECTED_PATH}
        self.assertTrue(F.exact_evidence(evidence))
        for k,v in [("sha256","0"*64),("filename","pool/main/f/other/unknown.deb"),("size",F.EXPECTED_SIZE-1),("version","other")]:
            with mock.patch.object(F.FONT,"metadata",return_value={**evidence,k:v}),mock.patch.object(F.urllib.request,"build_opener") as network:
                with self.assertRaises(F.FONT.FontError):F.prepare(pathlib.Path("unused"))
                network.assert_not_called()
    def test_no_redirect(self):
        self.assertIsNone(F.NoRedirect().redirect_request(None,None,302,"",{},"https://foreign.invalid"))

if __name__=="__main__":unittest.main()
