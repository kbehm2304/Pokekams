import fs from 'node:fs'
import path from 'node:path'

const POGO_BASE = 'https://pogoapi.net/api/v1'
const POKEAPI_BASE = 'https://pokeapi.co/api/v2'

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Erreur ${res.status} sur ${url}`)
  return res.json()
}

function toSlug(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length)
  let i = 0
  async function worker() {
    while (i < items.length) {
      const idx = i++
      results[idx] = await fn(items[idx], idx)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}

async function buildFrDictionary(types, fastPvp, chargedPvp, existingFr) {
  const pokemonFr = { ...(existingFr.pokemon || {}) }
  const movesFr = { ...(existingFr.moves || {}) }

  // 1. Espèces Pokémon (1 requête de liste + détail FR par ID manquant)
  const dexIds = [...new Set(types.map((t) => Number(t.pokemon_id)).filter(Boolean))]
  const missingDex = dexIds.filter((id) => !pokemonFr[String(id)])

  await mapLimit(missingDex, 8, async (id) => {
    try {
      const species = await fetchJson(`${POKEAPI_BASE}/pokemon-species/${id}`)
      const fr = species.names?.find((n) => n.language?.name === 'fr')?.name
      if (fr) pokemonFr[String(id)] = fr
    } catch {
      // On garde le repli anglais si l'ID n'existe pas sur PokéAPI
    }
  })

  // 2. Attaques (liste complète depuis PokéAPI, puis traduction FR)
  const missingMoves = new Set()
  for (const m of [...(fastPvp || []), ...(chargedPvp || [])]) {
    const key = toSlug(m.name)
    if (key && !movesFr[key]) missingMoves.add(key)
  }

  await mapLimit([...missingMoves], 8, async (slug) => {
    try {
      const move = await fetchJson(`${POKEAPI_BASE}/move/${slug}`)
      const fr = move.names?.find((n) => n.language?.name === 'fr')?.name
      if (fr) movesFr[slug] = fr
    } catch {
      // Certaines attaques propres à PoGo peuvent ne pas avoir le même slug
    }
  })

  return { pokemon: pokemonFr, moves: movesFr }
}

async function main() {
  const [types, fastPvp, chargedPvp, movesets] = await Promise.all([
    fetchJson(`${POGO_BASE}/pokemon_types.json`),
    fetchJson(`${POGO_BASE}/pvp_fast_moves.json`),
    fetchJson(`${POGO_BASE}/pvp_charged_moves.json`),
    fetchJson(`${POGO_BASE}/current_pokemon_moves.json`),
  ])

  const outDir = path.resolve('public')
  fs.mkdirSync(outDir, { recursive: true })

  const frPath = path.join(outDir, 'fr-names.json')
  let existingFr = { pokemon: {}, moves: {} }
  if (fs.existsSync(frPath)) {
    try {
      existingFr = JSON.parse(fs.readFileSync(frPath, 'utf8'))
    } catch {}
  }

  const frNames = await buildFrDictionary(types, fastPvp, chargedPvp, existingFr)

  fs.writeFileSync(
    path.join(outDir, 'pogo-data.json'),
    JSON.stringify({ updatedAt: new Date().toISOString(), types, fastPvp, chargedPvp, movesets })
  )
  fs.writeFileSync(frPath, JSON.stringify(frNames))

  console.log(
    `OK : ${types.length} entrées, ${Object.keys(frNames.pokemon).length} noms FR Pokémon, ${
      Object.keys(frNames.moves).length
    } attaques FR.`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
