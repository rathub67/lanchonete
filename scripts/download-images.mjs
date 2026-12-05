import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "images");
await mkdir(dir, { recursive: true });

const images = {
  "hero-burger.jpg": ["1568901346375-23c9450c58cd", 1800],
  "amarelinho.jpg": ["1550547660-d9450f859349", 1200],
  "bowl.jpg": ["1512621776951-a57141f2eefd", 1200],
  "bombom.jpg": ["1586816001966-79b736744398", 1200],
  "fritas.jpg": ["1573080496219-bb080dd4f877", 1200],
  "milkshake.jpg": ["1572490122747-3968b75cc699", 1200],
  "salao.jpg": ["1555396273-367ea4eb4db5", 1600],
  "delivery.jpg": ["1526367790999-0150786686a2", 1400],
  "brownie.jpg": ["1606313564200-e75d5e30476c", 1200],
  "reservas.jpg": ["1414235077428-338989a2e8c0", 1400],
  "combo.jpg": ["1551782450-a2132b4ba21d", 1200],
  "insta-1.jpg": ["1550317138-10000687a72b", 900],
  "insta-2.jpg": ["1590080875515-8a3a8dc5735e", 900],
  "insta-3.jpg": ["1551024506-0bccd828d307", 900],
};

for (const [file, [id, width]] of Object.entries(images)) {
  const url = `https://images.unsplash.com/photo-${id}?w=${width}&q=82&auto=format&fit=crop`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`FAILED ${file}: ${res.status}`);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(join(dir, file), buf);
  console.log(`OK ${file} (${(buf.length / 1024).toFixed(0)} KB)`);
}
