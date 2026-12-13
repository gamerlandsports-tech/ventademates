import fs from 'node:fs';
import path from 'node:path';

const outDir = path.join(process.cwd(), 'public', 'images', 'real');
fs.mkdirSync(outDir, { recursive: true });

// Wikipedia / Wikimedia Commons page titles for authentic botanical & mate photography
const targets = {
  'cedron.jpg': { wiki: 'es', title: 'Aloysia citrodora' },
  'boldo.jpg': { wiki: 'es', title: 'Peumus boldus' },
  'menta.jpg': { wiki: 'es', title: 'Mentha × piperita' },
  'melisa.jpg': { wiki: 'es', title: 'Melissa officinalis' },
  'incayuyo.jpg': { wiki: 'es', title: 'Lippia integrifolia' },
  'marcela.jpg': { wiki: 'es', title: 'Achyrocline satureioides' },
  'cola_de_caballo.jpg': { wiki: 'es', title: 'Equisetum arvense' },
  'tilo.jpg': { wiki: 'es', title: 'Tilia platyphyllos' },
  'romero.jpg': { wiki: 'es', title: 'Salvia rosmarinus' },
  'mate-madera.jpg': { wiki: 'es', title: 'Mate (recipiente)' },
  'bombilla-alpaca.jpg': { wiki: 'es', title: 'Bombilla (utensilio)' },
  'termo.jpg': { wiki: 'es', title: 'Termo' },
  'combo-equipo.jpg': { wiki: 'es', title: 'Mate (infusión)' },
};

async function fetchWikiImage(wiki, title) {
  const url = `https://${wiki}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    title
  )}&prop=pageimages&format=json&pithumbsize=800&redirects=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'UniversoDelMate/1.0' } });
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});
  return pages[0]?.thumbnail?.source || null;
}

for (const [filename, { wiki, title }] of Object.entries(targets)) {
  try {
    let imgUrl = await fetchWikiImage(wiki, title);
    if (!imgUrl && wiki === 'es') {
      imgUrl = await fetchWikiImage('en', title);
    }
    if (!imgUrl) {
      console.log('MISSING:', filename, title);
      continue;
    }
    const imgRes = await fetch(imgUrl, { headers: { 'User-Agent': 'UniversoDelMate/1.0' } });
    if (!imgRes.ok) {
      console.log('FAIL DL:', filename, imgRes.status);
      continue;
    }
    const buf = Buffer.from(await imgRes.arrayBuffer());
    fs.writeFileSync(path.join(outDir, filename), buf);
    console.log('SAVED:', filename, buf.length, 'bytes');
  } catch (e) {
    console.log('ERR:', filename, e.message);
  }
}
