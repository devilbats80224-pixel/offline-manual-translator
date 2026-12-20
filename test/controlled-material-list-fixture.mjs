import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';

export const materialListSource='ScotchBrite®, DI water, wipers and IPA';
export const materialListReading='ScotchBrite® 清潔用品、去離子水、擦拭布、異丙醇（IPA）';
export const materialListFixtures={
 positive:materialListSource,
 reorder:'ScotchBrite®, DI water, IPA and wipers',
 plainWater:'ScotchBrite®, water, wipers and IPA',
};

export async function syntheticMaterialList(which){
 const source=materialListFixtures[which];
 if(!source)throw Error('Unknown synthetic materials case');
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 pdf.setTitle('Synthetic printed material list '+which);
 const W=455,H=300,x=71,y=139,size=13;
 const page=pdf.addPage([W,H]);
 page.drawText(source,{x,y,font,size});
 page.drawRectangle({x:341,y:130,width:36,height:33,color:rgb(.16,.50,.77)});
 page.drawText('DOC-FIXTURE-22',{x,y:y-49,font,size:10});
 return {source,data:Buffer.from(await pdf.save()),frame:{W,H,x,y,h:size,w:font.widthOfTextAtSize(source,size)}};
}
