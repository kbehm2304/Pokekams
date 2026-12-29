import fs from 'node:fs'
import path from 'node:path'

const BASE = 'https://pogoapi.net/api/v1'

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Erreur ${res.status} sur ${url}`)
  }
  return res.json()
}

async function main() {
  const [types, fastPvp, chargedPvp, movesets] = await Promise.all([
    fetchJson(`${BASE}/pokemon_types.json`),
    fetchJson(`${BASE}/pvp_fast_moves.json`),
    fetchJson(`${BASE}/pvp_charged_moves.json`),
    fetchJson(`${BASE}/current_pokemon_moves.json`),
  ])

  const outDir = path.resolve('public')
  fs.mkdirSync(outDir, { recursive: true })

  const payload = {
    updatedAt: new Date().toISOString(),
    types,
    fastPvp,
    chargedPvp,
    movesets,
  }

  fs.writeFileSync(path.join(outDir, 'pogo-data.json'), JSON.stringify(payload))
  console.log(`OK : ${types.length} entrées Pokémon sauvegardées.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
