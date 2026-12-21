// Run node scripts/game-covers.cjs --write to rebuild the Game Crazy display.
// North American retail fronts from Libretro Thumbnails. The first two lists
// match the 6 by 6 entrance racks, in reading order, followed by the side walls.
const sharp = require('sharp')
const fs = require('node:fs')
const covers = {
  'Microsoft_-_Xbox': [
    'Crimson Skies - High Road to Revenge (USA) (En,Fr,De,Zh,Ko)',
    'Need for Speed - Underground (USA)',
    'Halo - Combat Evolved (USA)',
    'Star Wars - Knights of the Old Republic (USA)',
    'SSX 3 (USA)',
    "Tom Clancy's Splinter Cell (USA) (En,Fr)",
    "Tony Hawk's Underground (USA)",
    'Madden NFL 2004 (USA)',
    'Project Gotham Racing 2 (USA, Asia) (En,Ja,Fr,De,Es,It,Zh,Ko)',
    'Simpsons, The - Hit _ Run (USA, Japan)',
    'Prince of Persia - The Sands of Time (USA) (En,Fr,Es)',
    "Tom Clancy's Rainbow Six 3 (USA, Europe) (En,Fr,De,Es,It)",
    'Panzer Dragoon Orta (USA)',
    'Star Wars - Jedi Knight - Jedi Academy (USA) (En,Fr,De)',
    'Max Payne 2 - The Fall of Max Payne (USA)',
    'Beyond Good _ Evil (USA) (En,Fr,Es)',
    'Lord of the Rings, The - The Return of the King (USA)',
    'Amped 2 (USA)',
    'Elder Scrolls III, The - Morrowind (USA)',
    'Soulcalibur II (USA)',
    'Enter the Matrix (USA)',
    'NBA Street Vol. 2 (USA)',
    'Brute Force (USA) (En,Fr,De,Es,It)',
    'Top Spin (USA) (En,Fr,De)',
    'Counter-Strike (USA) (En,Fr,Es,It,Ko)',
    'JSRF - Jet Set Radio Future (USA)',
    'Grabbed by the Ghoulies (USA) (En,Fr,De,Es,It)',
    'Deus Ex - Invisible War (USA)',
    'Voodoo Vince (USA)',
    'True Crime - Streets of LA (USA, Korea)',
    'Nickelodeon SpongeBob SquarePants - Battle for Bikini Bottom (USA)',
    'MechAssault (USA, Europe) (En,Fr,De)',
    'Medal of Honor - Rising Sun (USA)',
    'XIII (USA, Europe) (En,Fr,De,Es,It)',
    'Midnight Club II (USA)',
    'Metal Arms - Glitch in the System (USA, Japan)',
  ],
  'Sony_-_PlayStation_2': [
    'Jak II (USA) (En,Ja,Fr,De,Es,It,Ko) (v1.00)',
    'Grand Theft Auto - Vice City (USA) (v1.40)',
    'SSX 3 (USA)',
    'Ratchet _ Clank - Going Commando (USA) (v1.01)',
    "Tony Hawk's Underground (USA)",
    'Final Fantasy X-2 (USA, Canada)',
    'Prince of Persia - The Sands of Time (USA) (En,Fr,Es)',
    'Simpsons, The - Hit _ Run (USA)',
    'SOCOM II - U.S. Navy SEALs (USA)',
    'Need for Speed - Underground (USA)',
    'Kingdom Hearts (USA)',
    'Madden NFL 2004 (USA)',
    'NBA Street Vol. 2 (USA)',
    'Silent Hill 3 (USA) (En,Ja,Fr,De,Es,It,Ko)',
    'Lord of the Rings, The - The Return of the King (USA)',
    'Soulcalibur II (USA)',
    'Beyond Good _ Evil (USA) (En,Fr,Es)',
    'Enter the Matrix (USA) (v1.01)',
    'Midnight Club II (USA)',
    'Metal Gear Solid 2 - Substance (USA)',
    'Devil May Cry 2 (USA) (Disc 1)',
    'Final Fantasy X (USA, Canada)',
    'WWE SmackDown! Here Comes the Pain (USA)',
    'Manhunt (USA)',
    'Dark Cloud 2 (USA) (v1.00)',
    'True Crime - Streets of LA (USA)',
    'Sly Cooper and the Thievius Raccoonus (USA)',
    'Gran Turismo 3 - A-Spec (USA) (v1.00)',
    'Dragon Ball Z - Budokai 2 (USA)',
    'Medal of Honor - Rising Sun (USA)',
    'Fatal Frame II - Crimson Butterfly (USA)',
    'Zone of the Enders - The 2nd Runner (USA)',
    'Grand Theft Auto III (USA)',
    'Castlevania - Lament of Innocence (USA)',
    "Tom Clancy's Splinter Cell (USA)",
    'Tekken 4 (USA)',
  ],
  'Nintendo_-_GameCube': [
    'Mario Kart - Double Dash!! (USA)',
    'Legend of Zelda, The - The Wind Waker (USA)',
    'Metroid Prime (USA)',
    'Super Smash Bros. Melee (USA) (En,Ja)',
    'Kirby Air Ride (USA)',
    'Viewtiful Joe (USA)',
    'F-Zero GX (USA)',
    'Super Mario Sunshine (USA)',
    'Mario Party 5 (USA)',
    '1080 Avalanche (USA)',
    'Animal Crossing (USA)',
    'Star Wars - Rogue Squadron III - Rebel Strike (USA)',
    'Wario World (USA)',
    'Simpsons, The - Hit _ Run (USA)',
    'Star Fox Adventures (USA)',
    "Luigi's Mansion (USA)",
    'SoulCalibur II (USA)',
    'Mario Golf - Toadstool Tour (USA)',
    'Pokemon Channel (USA)',
    'SSX 3 (USA)',
    "Sonic Adventure DX - Director's Cut (USA) (En,Ja,Fr,De,Es)",
    'Prince of Persia - The Sands of Time (USA) (En,Fr,Es) (Rev 1)',
    'Pikmin (USA)',
    'Skies of Arcadia Legends (USA)',
  ],
  'Nintendo_-_Game_Boy_Advance': [
    'Pokemon - Ruby Version (USA, Europe)',
    'Pokemon - Sapphire Version (USA, Europe)',
    'Mario _ Luigi - Superstar Saga (USA)',
    'Super Mario Advance 4 - Super Mario Bros. 3 (USA)',
    'Metroid Fusion (USA)',
    'Legend of Zelda, The - A Link to the Past _ Four Swords (USA)',
    'WarioWare, Inc. - Mega Microgame$! (USA)',
    'Fire Emblem (USA, Australia)',
    'Advance Wars 2 - Black Hole Rising (USA)',
    'Final Fantasy Tactics Advance (USA)',
    'Golden Sun - The Lost Age (USA, Europe)',
    'Kirby - Nightmare in Dream Land (USA)',
    'Sonic Advance 2 (USA) (En,Ja,Fr,De,Es,It)',
    'Castlevania - Aria of Sorrow (USA)',
    'Mega Man Zero 2 (USA)',
    'Donkey Kong Country (USA)',
    'Harvest Moon - Friends of Mineral Town (USA)',
    'Boktai - The Sun Is in Your Hand (USA)',
    'Sword of Mana (USA, Australia)',
    'Dragon Ball Z - The Legacy of Goku II (USA)',
    "Banjo-Kazooie - Grunty's Revenge (USA, Europe)",
    'Yu-Gi-Oh! - Worldwide Edition - Stairway to the Destined Duel (USA) (En,Ja,Fr,De,Es,It)',
    'Pokemon Pinball - Ruby _ Sapphire (USA)',
    "Super Mario Advance 3 - Yoshi's Island (USA)",
  ],
}
const output = 'src/store/game-covers.webp'
const columns = 12
const edge = 4
const width = 104
const tileWidth = width + edge * 2
const tiles = []
let top = 0
for (const [repo, names] of Object.entries(covers)) {
  const height = repo.endsWith('_Advance') ? width : 144
  for (const [i, name] of names.entries()) {
    const url =
      'https://raw.githubusercontent.com/libretro-thumbnails/' +
      repo +
      '/master/Named_Boxarts/' +
      encodeURIComponent(name) +
      '.png'
    tiles.push({ url, left: (i % columns) * tileWidth, top, height })
    if (i % columns === columns - 1) top += height + 2 * edge
  }
}

async function build() {
  const images = []
  const pending = tiles.slice()
  async function download() {
    while (pending.length) {
      const { url, left, top, height } = pending.shift()
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
      if (!response.ok) throw Error(url)
      const source = sharp(Buffer.from(await response.arrayBuffer()))
      const size = await source.metadata()
      if (Math.abs(size.width / size.height - width / height) > 0.08) throw Error(url)
      // Extend the edge pixels to keep adjacent boxes out of the mipmaps.
      const input = await source
        .resize(width, height, { fit: 'fill' })
        .extend({ top: edge, bottom: edge, left: edge, right: edge, extendWith: 'copy' })
        .png()
        .toBuffer()
      images.push({ input, left, top })
    }
  }
  await Promise.all(Array.from({ length: 5 }, download))
  return sharp({
    create: { width: columns * tileWidth, height: top, channels: 3, background: 'black' },
  })
    .composite(images)
    .webp({ quality: 84, effort: 6, smartSubsample: true })
    .toBuffer()
}

async function main() {
  if (tiles.length !== 120 || new Set(tiles.map((t) => t.url)).size !== tiles.length)
    throw Error('Unexpected cover selection')
  const write = process.argv.includes('--write')
  const data = write ? await build() : fs.readFileSync(output)
  const { info } = await sharp(data).raw().toBuffer({ resolveWithObject: true })
  if (info.width !== columns * tileWidth || info.height !== top)
    throw Error('Incorrect cover sheet dimensions')
  if (write) fs.writeFileSync(output, data)
  console.log(tiles.length + ' covers, ' + data.length + ' bytes')
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
