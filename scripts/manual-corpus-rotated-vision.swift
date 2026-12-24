import AppKit
import CoreGraphics
import CryptoKit
import Vision

func digest(_ b: Data) -> String { SHA256.hash(data:b).map { String(format:"%02x",$0) }.joined() }
func edges(_ r: CGRect) -> [Double] { [r.minX,r.minY,r.maxX,r.maxY] }
func run() throws {
 let args=CommandLine.arguments
 guard args.count == 6, args[2].range(of:"^[[:alnum:]_-]+$",options:.regularExpression) != nil,
       args[3].count == 64, args[4].count == 64 else { throw CocoaError(.fileReadCorruptFile) }
 let src=try Data(contentsOf:URL(fileURLWithPath:args[1]))
 let recipe=try Data(contentsOf:URL(fileURLWithPath:#filePath))
 guard digest(src)==args[3], digest(recipe)==args[4], let provider=CGDataProvider(data:src as CFData),
       let doc=CGPDFDocument(provider) else { throw CocoaError(.fileReadCorruptFile) }
 let fields=args[5].split(separator:",",omittingEmptySubsequences:false)
 let slots=fields.compactMap {Int($0)}
 guard fields.count==slots.count, !slots.isEmpty, slots.count<=11,
       slots==Array(Set(slots)).sorted(), slots.allSatisfy({$0>=1 && $0<=doc.numberOfPages})
 else { throw CocoaError(.fileReadCorruptFile) }
 for n in slots {
  try autoreleasepool {
   guard let page=doc.page(at:n) else { throw CocoaError(.fileReadCorruptFile) }
   let rotation=(page.rotationAngle%360+360)%360
   let media=page.getBoxRect(.mediaBox), view=page.getBoxRect(.cropBox).intersection(media)
   guard [90,270].contains(rotation), !view.isNull, view.width>0, view.height>0,
         view.width.isFinite, view.height.isFinite, view.width<=3000, view.height<=3000 else {
    throw CocoaError(.fileReadCorruptFile)
   }
   let w=Int(ceil(view.height*2.5)),h=Int(ceil(view.width*2.5))
   guard w*h<=8_000_000, let context=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:0,
      space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)
   else { throw CocoaError(.fileReadCorruptFile) }
   let raster=CGRect(x:0,y:0,width:w,height:h)
   context.setFillColor(NSColor.white.cgColor);context.fill(raster);context.clip(to:raster)
   // Explicit crop-to-raster mapping: PDF rotation is clockwise. This
   // also scales up to the chosen OCR DPI instead of relying on Quartz fit.
   let sx=Double(h)/view.width,sy=Double(w)/view.height
   let t=rotation==90
     ? CGAffineTransform(a:0,b:-sx,c:sy,d:0,tx:-sy*view.minY,ty:sx*view.maxX)
     : CGAffineTransform(a:0,b:sx,c:-sy,d:0,tx:sy*view.maxY,ty:-sx*view.minX)
   let warp=view.applying(t)
   guard abs(warp.minX)<0.02,abs(warp.minY)<0.02,abs(warp.width-Double(w))<0.02,abs(warp.height-Double(h))<0.02,
     t.inverted().a.isFinite,t.inverted().b.isFinite else { throw CocoaError(.fileReadCorruptFile) }
   context.concatenate(t);context.drawPDFPage(page)
   let request=VNRecognizeTextRequest()
   request.recognitionLevel = .accurate
   request.recognitionLanguages=["en-US","zh-Hant"]
   request.usesLanguageCorrection=false
   guard let img=context.makeImage() else { throw CocoaError(.fileReadCorruptFile) }
   try VNImageRequestHandler(cgImage:img).perform([request])
   let rows=(request.results ?? []).compactMap { o -> [String:Any]? in
    guard let text=o.topCandidates(1).first else{return nil}
    let b=o.boundingBox
    let px=CGRect(x:b.minX*Double(w),y:b.minY*Double(h),width:b.width*Double(w),height:b.height*Double(h))
    return ["t":text.string,"c":text.confidence,"boxNormBL":[b.minX,b.minY,b.width,b.height],
      "boxPdf":edges(px.applying(t.inverted()))]
   }
   let record:[String:Any]=["schema":3,"doc":args[2],"role":"original","sha256":args[3],
    "recipeSha":args[4],"coordinateSystem":"crop-pdf-v1","pageCount":doc.numberOfPages,"page":n,
    "rotation":rotation,"media":edges(media),"view":edges(view),"raster":[w,h],"observations":rows]
   let encoded=try JSONSerialization.data(withJSONObject:record,options:[.sortedKeys,.withoutEscapingSlashes])
   FileHandle.standardOutput.write(encoded+Data([10]))
  }
 }
}
do { try run() }
catch {
 FileHandle.standardError.write(Data("rotated-source-vision: source, geometry, or local OCR unavailable\n".utf8))
 exit(1)
}
