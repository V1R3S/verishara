// (working tool) shrink or slice a screenshot so it can be looked at
import sharp from "sharp";
const [file, out, width = "700", top = "0", height = "0"] = process.argv.slice(2);
let im = sharp(file);
const meta = await im.metadata();
if (+height) im = im.extract({ left: 0, top: +top, width: meta.width, height: Math.min(+height, meta.height - +top) });
await im.resize({ width: Math.min(+width, meta.width) }).jpeg({ quality: 70 }).toFile(out);
console.log(meta.width, meta.height);
