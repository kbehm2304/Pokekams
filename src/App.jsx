import React, { useEffect, useMemo, useState } from 'react';
import {
  Shield,
  UsersRound,
  PawPrint,
  Zap,
  RefreshCw,
  Search,
  Check,
  ChevronDown,
  ChevronUp,
  Filter,
  Sparkles,
  ArrowUpDown,
  Repeat,
  RotateCcw,
  X,
  Wrench,
  Save,
  Cloud,
} from 'lucide-react';

const ALL_TYPES = [
  'Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice',
  'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug',
  'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy',
];

const TYPE_FR = {
  Normal: 'Normal', Fire: 'Feu', Water: 'Eau', Electric: 'Électrik',
  Grass: 'Plante', Ice: 'Glace', Fighting: 'Combat', Poison: 'Poison',
  Ground: 'Sol', Flying: 'Vol', Psychic: 'Psy', Bug: 'Insecte',
  Rock: 'Roche', Ghost: 'Spectre', Dragon: 'Dragon', Dark: 'Ténèbres',
  Steel: 'Acier', Fairy: 'Fée',
};

const UI_THEME = {
  bg: '#0b1120',          // fond global (conserve le bord à bord PWA)
  surface: '#172236',     // cartes principales
  surfaceAlt: '#1e2c45',  // carte ouverte / mise en avant
  inset: '#101a2c',       // encarts internes
  border: '#2c3d58',      // bordure fine
  textMuted: '#cbd5e1',   // textes secondaires plus nets
  accent: '#28a5a8',      // turquoise principal (onglets, tris, filtres)
  accentBg: '#12363a',    // fond turquoise sombre
  accentText: '#7ee3e6',  // texte lisible sur fond turquoise
  owned: '#f37b1f',       // orange pour les Pokémon possédés
  ownedBg: '#3f2009',     // fond orange sombre
  ownedText: '#fed7aa',   // texte lisible sur fond orange
  badgeGold: '#c084fc',   // or / ambre pour le compteur de possession
  badgeGoldBg: '#3b0764', // fond ambre sombre
  badgeGoldText: '#e9d5ff', // texte ambre lisible
};

const SORT_ACCENT = {
  speed: '#28a5a8',
  dpt: '#f87171',
  dpe: '#c084fc',
  min_weak: '#38bdf8',
  max_resist: '#34d399',  // reste vert pour les résistances
  max_strength: '#fbbf24',
};

const ROLE_ACCENT = ['#28a5a8', '#38bdf8', '#c084fc'];


const TYPE_COLORS = {
  Normal: '#9ca3af', Fire: '#f97316', Water: '#3b82f6', Electric: '#eab308',
  Grass: '#22c55e', Ice: '#06b6d4', Fighting: '#ef4444', Poison: '#a855f7',
  Ground: '#d97706', Flying: '#818cf8', Psychic: '#ec4899', Bug: '#84cc16',
  Rock: '#b45309', Ghost: '#6366f1', Dragon: '#7c3aed', Dark: '#475569',
  Steel: '#64748b', Fairy: '#f472b6',
};

const FORM_FR = {
  ALOLA: "d'Alola",
  GALAR: 'de Galar',
  HISUI: 'de Hisui',
  PALDEA: 'de Paldea',
  SHADOW: 'Obscur',
  PURIFIED: 'Purifié',
  ORIGIN: 'Originel',
  ALTERED: 'Alternatif',
  THERIAN: 'Totémique',
  INCARNATE: 'Avatar',
  SKY: 'Céleste',
  LAND: 'Terrestre',
  MEGA: 'Méga-',
};

const COSTUME_TOKENS = [
  'COSTUME', 'EVENT', 'PARTY', 'HAT', 'SCARF', 'CROWN', 'HOLIDAY',
  'SPRING', 'SUMMER', 'WINTER', 'FALL', 'AUTUMN', 'TOUR', 'GO_FEST',
  'FRAGMENT', 'ARMORED', 'ARMOR', 'FESTIVAL', 'NEW_YEAR', 'ANNIVERSARY',
  'CAP', 'VISOR', 'SUNGLASSES', 'FLOWER', 'HALLOWEEN', 'CHRISTMAS',
  'LUNAR', 'DETECTIVE', 'FASHION', 'POP_STAR', 'ROCK_STAR', 'COACHELLA',
  'COPY', 'CLONE', 'SAFARI', 'SPECIAL', 'BIRTHDAY', 'BACKPACK', 'SQUAD',
  'CHERRY_BLOSSOM', 'KIMONO', 'YUKATA', 'PIKACHU_', 'EEVEE_',
];


const KNOWN_NON_COSTUME_FORMS = new Set([
  'NORMAL',
  'ALOLA', 'ALOLAN',
  'GALAR', 'GALARIAN',
  'HISUI', 'HISUIAN',
  'PALDEA', 'PALDEAN',
  'ORIGIN', 'ALTERED', 'THERIAN', 'INCARNATE',
  'SKY', 'LAND',
  'SUNNY', 'RAINY', 'SNOWY',
  'ATTACK', 'DEFENSE', 'SPEED',
  'PLANT', 'SANDY', 'TRASH',
  'OVERCAST', 'SUNSHINE',
  'WEST_SEA', 'EAST_SEA',
  'HEAT', 'WASH', 'FROST', 'FAN', 'MOW',
  'RED_STRIPED', 'BLUE_STRIPED', 'WHITE_STRIPED',
  'STANDARD', 'ZEN',
  'SPRING', 'SUMMER', 'AUTUMN', 'WINTER',
  'ORDINARY', 'RESOLUTE',
  'ARIA', 'PIROUETTE',
  'INCARNATE', 'THERIAN',
  'BLACK', 'WHITE',
  'BAILE', 'POMPOM', 'PAU', 'SENSU',
  'MIDDAY', 'MIDNIGHT', 'DUSK',
  'SOLO', 'SCHOOL',
  'METEOR', 'CORE',
  'DUSK_MANE', 'DAWN_WINGS', 'ULTRA',
  'AMPED', 'LOW_KEY',
  'ICE', 'NOICE',
  'FULL_BELLY', 'HANGRY',
  'HERO', 'ZERO',
  'ROAMING', 'CHEST',
  'FAMILY_OF_THREE', 'FAMILY_OF_FOUR',
  'SINGLE_STRIKE', 'RAPID_STRIKE',
  'ICE_RIDER', 'SHADOW_RIDER',
  'COMPLETE', 'TEN_PERCENT', 'FIFTY_PERCENT',
]);

function classifyForm(rawForm) {
  const f = String(rawForm || '').trim().toUpperCase();
  if (!f || f === 'NORMAL') return { kind: 'normal', canonical: 'NORMAL' };
  if (f.includes('MEGA')) return { kind: 'mega', canonical: 'MEGA' };
  if (f.includes('SHADOW')) return { kind: 'shadow', canonical: 'SHADOW' };
  if (f.includes('PURIFIED')) return { kind: 'purified', canonical: 'PURIFIED' };

  if (
    COSTUME_TOKENS.some((tok) => f.includes(tok)) ||
    f.includes('GOFEST') ||
    f.includes('FLYING') ||
    f.includes('DOCTOR') ||
    f.includes('TIARA') ||
    f.includes('ANNIV') ||
    /20\d{2}/.test(f)
  ) {
    return { kind: 'costume', canonical: f };
  }

  if (KNOWN_NON_COSTUME_FORMS.has(f)) {
    return { kind: 'regional', canonical: f };
  }

  // Filet de sécurité : les formes inconnues de Pikachu sont quasi toutes costumées
  return { kind: 'costume', canonical: f };
}


const TYPE_CHART = {
  Normal: { weak: ['Fighting'], resist: [], immune: ['Ghost'] },
  Fire: { weak: ['Water', 'Ground', 'Rock'], resist: ['Fire', 'Grass', 'Ice', 'Bug', 'Steel', 'Fairy'], immune: [] },
  Water: { weak: ['Electric', 'Grass'], resist: ['Fire', 'Water', 'Ice', 'Steel'], immune: [] },
  Electric: { weak: ['Ground'], resist: ['Electric', 'Flying', 'Steel'], immune: [] },
  Grass: { weak: ['Fire', 'Ice', 'Poison', 'Flying', 'Bug'], resist: ['Water', 'Electric', 'Grass', 'Ground'], immune: [] },
  Ice: { weak: ['Fire', 'Fighting', 'Rock', 'Steel'], resist: ['Ice'], immune: [] },
  Fighting: { weak: ['Flying', 'Psychic', 'Fairy'], resist: ['Bug', 'Rock', 'Dark'], immune: [] },
  Poison: { weak: ['Ground', 'Psychic'], resist: ['Grass', 'Fighting', 'Poison', 'Bug', 'Fairy'], immune: [] },
  Ground: { weak: ['Water', 'Grass', 'Ice'], resist: ['Poison', 'Rock'], immune: ['Electric'] },
  Flying: { weak: ['Electric', 'Ice', 'Rock'], resist: ['Grass', 'Fighting', 'Bug'], immune: ['Ground'] },
  Psychic: { weak: ['Bug', 'Ghost', 'Dark'], resist: ['Fighting', 'Psychic'], immune: [] },
  Bug: { weak: ['Fire', 'Flying', 'Rock'], resist: ['Grass', 'Fighting', 'Ground'], immune: [] },
  Rock: { weak: ['Water', 'Grass', 'Fighting', 'Ground', 'Steel'], resist: ['Normal', 'Fire', 'Poison', 'Flying'], immune: [] },
  Ghost: { weak: ['Ghost', 'Dark'], resist: ['Poison', 'Bug'], immune: ['Normal', 'Fighting'] },
  Dragon: { weak: ['Ice', 'Dragon', 'Fairy'], resist: ['Fire', 'Water', 'Electric', 'Grass'], immune: [] },
  Dark: { weak: ['Fighting', 'Bug', 'Fairy'], resist: ['Ghost', 'Dark'], immune: ['Psychic'] },
  Steel: { weak: ['Fire', 'Fighting', 'Ground'], resist: ['Normal', 'Grass', 'Ice', 'Flying', 'Psychic', 'Bug', 'Rock', 'Dragon', 'Steel', 'Fairy'], immune: ['Poison'] },
  Fairy: { weak: ['Poison', 'Steel'], resist: ['Fighting', 'Bug', 'Dark'], immune: ['Dragon'] },
};

const normalizeText = (str) =>
  String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');


function toSlug(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatPokemonNameFr(rawName, rawForm, dexId, pokemonFrMap) {
  const baseFr = pokemonFrMap?.[String(dexId)] || rawName;
  const { kind, canonical } = classifyForm(rawForm);
  if (kind === 'normal') return baseFr;
  if (kind === 'mega') return `Méga-${baseFr}`;
  if (kind === 'shadow') return `${baseFr} (Obscur)`;
  if (kind === 'purified') return `${baseFr} (Purifié)`;
  const formLabel = FORM_FR[canonical] || rawForm;
  return `${baseFr} (${formLabel})`;
}

function getDefenseMultipliers(types = []) {
  const mults = {};
  for (const atk of ALL_TYPES) {
    let m = 1;
    for (const def of types) {
      const entry = TYPE_CHART[def];
      if (!entry) continue;
      if (entry.weak.includes(atk)) m *= 1.6;
      else if (entry.resist.includes(atk)) m *= 0.625;
      else if (entry.immune.includes(atk)) m *= 0.390625;
    }
    if (Math.abs(m - 1) > 0.01) mults[atk] = Number(m.toFixed(3));
  }
  const weak = Object.entries(mults).filter(([, v]) => v > 1.05).sort((a, b) => b[1] - a[1]);
  const resist = Object.entries(mults).filter(([, v]) => v < 0.95).sort((a, b) => a[1] - b[1]);
  return { weak, resist };
}

function getOffenseStrengths(types = []) {
  const results = [];
  for (const targetType of ALL_TYPES) {
    let hits = 0;
    let mult = 1;
    for (const atkType of types) {
      const entry = TYPE_CHART[targetType];
      if (entry?.weak.includes(atkType)) {
        hits += 1;
        mult = hits === 1 ? 1.6 : 2.56;
      }
    }
    if (hits > 0) results.push({ targetType, mult, hits });
  }
  return results.sort((a, b) => b.mult - a.mult || a.targetType.localeCompare(b.targetType, 'fr'));
}

function computeBestCombo(pokemon, fastMap, chargedMap, allowElite = true, primarySort = 'speed') {
  const eliteFastSet = new Set(pokemon.eliteFastMoves || []);
  const eliteChargedSet = new Set(pokemon.eliteChargedMoves || []);

  const fastList = (pokemon.fastMoves || [])
    .map((id) => fastMap?.get(id))
    .filter((m) => m && (allowElite || !eliteFastSet.has(m.id)) && m.energy > 0);

  const chargedList = (pokemon.chargedMoves || [])
    .map((id) => chargedMap?.get(id))
    .filter((m) => m && (allowElite || !eliteChargedSet.has(m.id)) && m.energy > 0);

  if (fastList.length === 0 || chargedList.length === 0) return null;

  let best = null;

  for (const fast of fastList) {
    const fastStab = pokemon.types.includes(fast.type) ? 1.2 : 1.0;
    const fastElite = eliteFastSet.has(fast.id);
    const fastEffDpt = fast.dpt * fastStab;

    for (const charged of chargedList) {
      const chargedStab = pokemon.types.includes(charged.type) ? 1.2 : 1.0;
      const chargedElite = eliteChargedSet.has(charged.id);
      const chargedEffPower = charged.power * chargedStab;

      const cycles = Math.ceil(charged.energy / fast.energy);
      const turnsToFire = cycles * fast.turns;
      const baitBonus = charged.energy <= 45 ? 1.06 : 1.0;

      const comboScore = Number(
        (((fastEffDpt * turnsToFire + chargedEffPower) / turnsToFire) * baitBonus).toFixed(2)
      );

      const stabBonus = (fastStab > 1 ? 1.08 : 1) * (chargedStab > 1 ? 1.08 : 1);
      const speedFactor = 12 / Math.max(6, turnsToFire);
      const efficiencyScore = Number(
        (((charged.dpe || 0) * 10 * Math.pow(speedFactor, 0.55) + (fast.ept || 0) * 1.4) * stabBonus).toFixed(2)
      );

      const candidate = {
        fast,
        charged,
        cycles,
        turnsToFire,
        fastStab: fastStab > 1,
        chargedStab: chargedStab > 1,
        usesElite: fastElite || chargedElite,
        fastElite,
        chargedElite,
        comboScore,
        efficiencyScore,
      };

      const isBetter = !best
        ? true
        : primarySort === 'speed'
        ? candidate.turnsToFire < best.turnsToFire ||
          (candidate.turnsToFire === best.turnsToFire && candidate.comboScore > best.comboScore)
        : primarySort === 'dpe'
        ? candidate.efficiencyScore > best.efficiencyScore ||
          (candidate.efficiencyScore === best.efficiencyScore && candidate.turnsToFire < best.turnsToFire)
        : candidate.comboScore > best.comboScore ||
          (candidate.comboScore === best.comboScore && candidate.turnsToFire < best.turnsToFire);

      if (isBetter) {
        best = candidate;
      }
    }
  }

  return best;
}


function leadScore(pokemon) {
  const speedPart = Number.isFinite(pokemon.turnsToCharge)
    ? Math.max(0, 30 - pokemon.turnsToCharge * 2)
    : 0;
  const weakPenalty = (pokemon.weakCount ?? 0) * 8;
  const resistBonus = (pokemon.resistCount ?? 0) * 2;
  return speedPart + resistBonus - weakPenalty;
}

function evaluateTrioMetrics(members = []) {
  const coveredTypes = new Set();
  const resistedTypes = new Set();
  const weakCounts = new Map();

  for (const p of members) {
    if (!p) continue;
    for (const s of getOffenseStrengths(p.types)) coveredTypes.add(s.targetType);
    const { weak, resist } = getDefenseMultipliers(p.types);
    for (const [t] of resist) resistedTypes.add(t);
    for (const [t] of weak) weakCounts.set(t, (weakCounts.get(t) || 0) + 1);
  }

  let sharedWeakPenalty = 0;
  const sharedWeaknesses = [];
  for (const [t, count] of weakCounts.entries()) {
    if (count === 2) {
      sharedWeakPenalty += 14;
      sharedWeaknesses.push({ type: t, count });
    } else if (count >= 3) {
      sharedWeakPenalty += 35;
      sharedWeaknesses.push({ type: t, count });
    }
  }

  const bestLead = [...members].sort((a, b) => leadScore(b) - leadScore(a))[0];
  const score = Number(
    (
      coveredTypes.size * 12 +
      resistedTypes.size * 2 +
      (bestLead ? leadScore(bestLead) * 0.7 : 0) -
      sharedWeakPenalty
    ).toFixed(1)
  );

  return {
    coveredCount: coveredTypes.size,
    resistedCount: resistedTypes.size,
    sharedWeaknesses,
    score,
  };
}

function getFormPriority(formKind) {
  if (formKind === 'normal') return 0;
  if (formKind === 'regional') return 1;
  if (formKind === 'shadow' || formKind === 'purified') return 2;
  if (formKind === 'mega') return 3;
  if (formKind === 'costume') return 4;
  return 5;
}

function getMovesetSignature(p) {
  const types = [...(p.types || [])].sort().join(',');
  const fast = [...(p.fastMoves || [])].sort().join(',');
  const charged = [...(p.chargedMoves || [])].sort().join(',');
  return `${types}|${fast}|${charged}`;
}

function dedupeFormsForTeam(candidates = []) {
  const byGroup = new Map();

  for (const p of candidates) {
    const sig = p.formKind === 'regional' ? getMovesetSignature(p) : 'BASE';
    const key = `${p.dex}__${sig}`;
    const existing = byGroup.get(key);

    if (!existing || getFormPriority(p.formKind) < getFormPriority(existing.formKind)) {
      byGroup.set(key, p);
    }
  }

  const chosenIds = new Set(Array.from(byGroup.values()).map((p) => p.id));
  const seenKeys = new Set();
  const result = [];

  for (const p of candidates) {
    if (!chosenIds.has(p.id)) continue;
    const sig = p.formKind === 'regional' ? getMovesetSignature(p) : 'BASE';
    const key = `${p.dex}__${sig}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    result.push(p);
  }

  return result;
}


function recommendTeam(candidates = [], maxPool = 24, strictLead = false) {
  const deduped = dedupeFormsForTeam(candidates);
  const pool = deduped.slice(0, maxPool);

  if (pool.length < 3) return null;

  const pre = pool.map((p, idx) => {
    const strengths = new Set(getOffenseStrengths(p.types).map((s) => s.targetType));
    const { weak, resist } = getDefenseMultipliers(p.types);
    return {
      p,
      idx,
      strengths,
      weakSet: new Set(weak.map(([t]) => t)),
      resistSet: new Set(resist.map(([t]) => t)),
      leadScore: leadScore(p),
    };
  });

  let best = null;

  for (let i = 0; i < pre.length - 2; i++) {
    for (let j = i + 1; j < pre.length - 1; j++) {
      for (let k = j + 1; k < pre.length; k++) {
        const trio = [pre[i], pre[j], pre[k]];

        const coveredTypes = new Set();
        const resistedTypes = new Set();
        const weakCounts = new Map();

        for (const item of trio) {
          for (const t of item.strengths) coveredTypes.add(t);
          for (const t of item.resistSet) resistedTypes.add(t);
          for (const t of item.weakSet) {
            weakCounts.set(t, (weakCounts.get(t) || 0) + 1);
          }
        }

        let sharedWeakPenalty = 0;
        const sharedWeaknesses = [];
        for (const [t, count] of weakCounts.entries()) {
          if (count === 2) {
            sharedWeakPenalty += 14;
            sharedWeaknesses.push({ type: t, count });
          } else if (count >= 3) {
            sharedWeakPenalty += 35;
            sharedWeaknesses.push({ type: t, count });
          }
        }

        const ordered = [...trio].sort((a, b) => b.leadScore - a.leadScore);
        const lead = ordered[0];

        if (strictLead && (lead.p.weakCount ?? 0) > 2) continue;

        const rankBonus = (maxPool * 3 - (pre[i].idx + pre[j].idx + pre[k].idx)) * 1.2;
        const leadBonus = lead.leadScore * (strictLead ? 1.4 : 0.7);

        const score = Number(
          (
            coveredTypes.size * 12 +
            resistedTypes.size * 2 +
            rankBonus +
            leadBonus -
            sharedWeakPenalty
          ).toFixed(1)
        );

        if (!best || score > best.score) {
          best = {
            members: ordered.map((x) => x.p),
            coveredCount: coveredTypes.size,
            resistedCount: resistedTypes.size,
            sharedWeaknesses,
            score,
          };
        }
      }
    }
  }

  return best;
}

function normalizePoGoData(raw, frNames = {}) {
  if (!raw || !Array.isArray(raw.types)) return null;
  const pokemonFrMap = frNames.pokemon || {};
  const movesFrMap = frNames.moves || {};

  const fastMap = new Map();
  for (const m of raw.fastPvp || []) {
    const frName = movesFrMap[toSlug(m.name)] || m.name;
    fastMap.set(m.name, {
      id: m.name,
      name: frName,
      rawName: m.name,
      type: m.type,
      power: Number(m.power) || 0,
      energy: Number(m.energy_delta) || 0,
      turns: Math.max(1, Number(m.turn_duration) || 1),
      dpt: Number(((m.power || 0) / Math.max(1, m.turn_duration || 1)).toFixed(2)),
      ept: Number(((m.energy_delta || 0) / Math.max(1, m.turn_duration || 1)).toFixed(2)),
    });
  }

  const chargedMap = new Map();
  for (const m of raw.chargedPvp || []) {
    const frName = movesFrMap[toSlug(m.name)] || m.name;
    const energy = Math.abs(Number(m.energy_delta) || 0);
    const power = Number(m.power) || 0;
    chargedMap.set(m.name, {
      id: m.name,
      name: frName,
      rawName: m.name,
      type: m.type,
      power,
      energy,
      dpe: energy > 0 ? Number((power / energy).toFixed(2)) : 0,
    });
  }

  const movesetsByKey = new Map();
  for (const entry of raw.movesets || []) {
    const info = {
      fast: entry.fast_moves || [],
      charged: entry.charged_moves || [],
      eliteFast: entry.elite_fast_moves || [],
      eliteCharged: entry.elite_charged_moves || [],
    };
    const key = `${entry.pokemon_name}__${entry.form || 'Normal'}`;
    movesetsByKey.set(key, info);
    if (!movesetsByKey.has(entry.pokemon_name)) {
      movesetsByKey.set(entry.pokemon_name, info);
    }
  }

  const seen = new Set();
  const pokemons = [];
  for (const t of raw.types) {
    const form = t.form && t.form !== 'Normal' ? t.form : '';
    const id = form ? `${t.pokemon_name} (${form})` : t.pokemon_name;
    if (seen.has(id)) continue;
    seen.add(id);

    const { kind, canonical } = classifyForm(form);
    const formToken = String(form || canonical || 'NORMAL')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_');
    const boxKey = `${t.pokemon_id || 0}__${formToken}__${kind}`;

    const ms =
      movesetsByKey.get(`${t.pokemon_name}__${t.form || 'Normal'}`) ||
      movesetsByKey.get(t.pokemon_name) ||
      { fast: [], charged: [], eliteFast: [], eliteCharged: [] };

    const eliteFast = (ms.eliteFast || []).filter((n) => fastMap.has(n));
    const eliteCharged = (ms.eliteCharged || []).filter((n) => chargedMap.has(n));
    const fastAll = [...new Set([...ms.fast, ...eliteFast])].filter((n) => fastMap.has(n));
    const chargedAll = [...new Set([...ms.charged, ...eliteCharged])].filter((n) => chargedMap.has(n));

    pokemons.push({
      id,
      boxKey,
      formKind: kind,
      dex: t.pokemon_id || 0,
      name: formatPokemonNameFr(t.pokemon_name, form, t.pokemon_id, pokemonFrMap),
      rawName: id,
      types: Array.isArray(t.type) ? t.type : [],
      fastMoves: fastAll,
      chargedMoves: chargedAll,
      eliteFastMoves: eliteFast,
      eliteChargedMoves: eliteCharged,
    });
  }

  pokemons.sort((a, b) => a.dex - b.dex || a.name.localeCompare(b.name, 'fr'));

  return {
    updatedAt: raw.updatedAt || null,
    pokemons,
    fastMoves: Array.from(fastMap.values()).sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    chargedMoves: Array.from(chargedMap.values()).sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    fastMap,
    chargedMap,
  };
}

function TypeBadge({ type, extra }) {
  const color = TYPE_COLORS[type] || '#64748b';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        borderRadius: 999,
        padding: '2px 8px',
        fontSize: 12,
        fontWeight: 500,
        color: '#fff',
        backgroundColor: `${color}33`,
        border: `1px solid ${color}88`,
      }}
    >
      <span
        style={{
          height: 6,
          width: 6,
          borderRadius: '50%',
          backgroundColor: color,
        }}
      />
      {TYPE_FR[type] || type}
      {extra ? <span style={{ opacity: 0.85 }}>{extra}</span> : null}
    </span>
  );
}

function EliteBadge() {
  return (
    <span
      title="Attaque Élite / Événement"
      style={{
        fontSize: 10,
        fontWeight: 700,
        padding: '1px 5px',
        borderRadius: 6,
        background: '#4c1d95',
        border: '1px solid #a855f7',
        color: '#e9d5ff',
        letterSpacing: 0.2,
      }}
    >
      Élite
    </span>
  );
}

function PokemonDetails({ pokemon, data, allowEliteCombo = true, primarySort = 'speed' }) {
  const { weak, resist } = getDefenseMultipliers(pokemon.types);
  const strengths = getOffenseStrengths(pokemon.types);
  const eliteFastSet = new Set(pokemon.eliteFastMoves || []);
  const eliteChargedSet = new Set(pokemon.eliteChargedMoves || []);
  const fastObjs = pokemon.fastMoves.map((n) => data?.fastMap.get(n)).filter(Boolean);
  const chargedObjs = pokemon.chargedMoves.map((n) => data?.chargedMap.get(n)).filter(Boolean);
  const bestCombo = computeBestCombo(pokemon, data?.fastMap, data?.chargedMap, allowEliteCombo, primarySort);


  return (
    <>
      {bestCombo && (
        <div
          style={{
            marginTop: 10,
            padding: 10,
            borderRadius: 10,
            background: '#12363a',
            border: '1px solid #28a5a8',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <strong style={{ color: '#7ee3e6' }}>Combo conseillé :</strong>
            <span style={{ fontWeight: 600, color: '#f8fafc' }}>
              {bestCombo.fast.name} + {bestCombo.charged.name}
            </span>
            {bestCombo.usesElite && <EliteBadge />}
          </div>
          <div style={{ color: '#bae6fd' }}>
            {bestCombo.turnsToFire} tours ({(bestCombo.turnsToFire * 0.5).toFixed(1)}s) •{' '}
            {primarySort === 'dpe' ? (
              <>
                mix <strong>{bestCombo.efficiencyScore}</strong>
              </>
            ) : (
              <>
                score <strong>{bestCombo.comboScore}</strong>
              </>
            )}
          </div>

        </div>
      )}

      <div
        style={{
          marginTop: 10,
          padding: 10,
          borderRadius: 10,
          background: UI_THEME.inset,
          border: `1px solid ${UI_THEME.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          fontSize: 12,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ color: '#38bdf8', fontWeight: 600 }}>Forces (attaque) :</span>
          {strengths.map(({ targetType, mult }) => (
            <TypeBadge
              key={targetType}
              type={targetType}
              extra={` x${mult}${mult >= 2.5 ? ' (double)' : ''}`}
            />
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ color: '#f87171', fontWeight: 600 }}>Faiblesses :</span>
          {weak.map(([t, v]) => (
            <TypeBadge key={t} type={t} extra={` x${v}`} />
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ color: '#34d399', fontWeight: 600 }}>Résiste :</span>
          {resist.map(([t, v]) => (
            <TypeBadge key={t} type={t} extra={` x${v}`} />
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 10,
          padding: 10,
          borderRadius: 10,
          background: UI_THEME.inset,
          border: `1px solid ${UI_THEME.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          fontSize: 12,
        }}
      >
        <div>
          <div style={{ color: '#7ee3e6', fontWeight: 600, marginBottom: 4 }}>
            Attaques immédiates possibles ({fastObjs.length})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {fastObjs.map((m) => {
              const stab = pokemon.types.includes(m.type);
              const isElite = eliteFastSet.has(m.id);
              return (
                <span
                  key={m.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3px 8px',
                    borderRadius: 8,
                    background: UI_THEME.surfaceAlt,
                    border: isElite
                      ? '1px solid #a855f7'
                      : stab
                      ? '1px solid #f59e0b'
                      : `1px solid ${UI_THEME.border}`,
                  }}
                >
                  {m.name}
                  <span style={{ color: '#94a3b8' }}>
                    ({m.dpt} DPT / {m.ept} EPT / {m.turns}t)
                  </span>
                  {stab && <Sparkles size={11} color="#fbbf24" title="STAB" />}
                  {isElite && <EliteBadge />}
                </span>
              );
            })}
            {fastObjs.length === 0 && <span style={{ color: '#64748b' }}>Aucune</span>}
          </div>
        </div>

        <div>
          <div style={{ color: '#c084fc', fontWeight: 600, marginBottom: 4 }}>
            Attaques chargées possibles ({chargedObjs.length})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {chargedObjs.map((m) => {
              const stab = pokemon.types.includes(m.type);
              const isElite = eliteChargedSet.has(m.id);
              return (
                <span
                  key={m.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3px 8px',
                    borderRadius: 8,
                    background: UI_THEME.surfaceAlt,
                    border: isElite
                      ? '1px solid #a855f7'
                      : stab
                      ? '1px solid #f59e0b'
                      : `1px solid ${UI_THEME.border}`,
                  }}
                >
                  {m.name}
                  <span style={{ color: '#94a3b8' }}>
                    ({m.power} dmg / {m.energy} én. / {m.dpe} DPE)
                  </span>
                  {stab && <Sparkles size={11} color="#fbbf24" title="STAB" />}
                  {isElite && <EliteBadge />}
                </span>
              );
            })}
            {chargedObjs.length === 0 && <span style={{ color: '#64748b' }}>Aucune</span>}
          </div>
        </div>
      </div>
    </>
  );
}

const STORAGE_OWNED_KEY = 'pokekams_owned_v2';
const STORAGE_DATA_KEY = 'pokekams_pogo_cache_v1';
const STORAGE_FR_KEY = 'pokekams_fr_cache_v1';
function TypeChartModal({ open, onClose }) {
  const [typeA, setTypeA] = useState('Water');
  const [typeB, setTypeB] = useState('');

  if (!open) return null;

  const activeTypes = [typeA, typeB].filter(Boolean);
  const { weak, resist } = getDefenseMultipliers(activeTypes);

  const selectStyle = {
    padding: '7px 10px',
    borderRadius: 8,
    border: `1px solid ${UI_THEME.border}`,
    background: UI_THEME.inset,
    color: '#f1f5f9',
    fontSize: 13,
    flex: 1,
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'rgba(2, 6, 23, 0.78)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '85dvh',
          overflowY: 'auto',
          borderRadius: 16,
          padding: 16,
          background: UI_THEME.surface,
          border: `1px solid ${UI_THEME.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ fontSize: 15 }}>Forces et Faiblesses</strong>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: UI_THEME.inset,
              border: `1px solid ${UI_THEME.border}`,
              color: '#f1f5f9',
              borderRadius: 8,
              padding: '4px 8px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={typeA} onChange={(e) => setTypeA(e.target.value)} style={selectStyle}>
            {ALL_TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_FR[t]}</option>
            ))}
          </select>

          <select value={typeB} onChange={(e) => setTypeB(e.target.value)} style={selectStyle}>
            <option value="">Type 2 (optionnel)</option>
            {ALL_TYPES.filter((t) => t !== typeA).map((t) => (
              <option key={t} value={t}>{TYPE_FR[t]}</option>
            ))}
          </select>

          {typeB && (
            <button
              type="button"
              onClick={() => setTypeB('')}
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                border: `1px solid ${UI_THEME.border}`,
                background: UI_THEME.inset,
                color: UI_THEME.textMuted,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Mono-type
            </button>
          )}
        </div>

        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: UI_THEME.inset,
            border: `1px solid ${UI_THEME.border}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: 12,
          }}
        >
          <div style={{ fontWeight: 700, color: '#f8fafc' }}>Défense ({activeTypes.map((t) => TYPE_FR[t]).join(' / ')})</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span style={{ color: '#f87171', fontWeight: 600 }}>Faiblesses :</span>
            {weak.length ? weak.map(([t, v]) => <TypeBadge key={t} type={t} extra={` x${v}`} />) : <span style={{ color: '#64748b' }}>Aucune</span>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span style={{ color: '#34d399', fontWeight: 600 }}>Résiste :</span>
            {resist.length ? resist.map(([t, v]) => <TypeBadge key={t} type={t} extra={` x${v}`} />) : <span style={{ color: '#64748b' }}>Aucune</span>}
          </div>
        </div>

        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: UI_THEME.inset,
            border: `1px solid ${UI_THEME.border}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            fontSize: 12,
          }}
        >
          <div style={{ fontWeight: 700, color: '#f8fafc' }}>Attaque (STAB)</div>
          {activeTypes.map((t) => {
            const strengths = getOffenseStrengths([t]);
            return (
              <div key={t} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <TypeBadge type={t} />
                <span style={{ color: '#94a3b8' }}>→</span>
                {strengths.length ? (
                  strengths.map(({ targetType, mult }) => (
                    <TypeBadge key={targetType} type={targetType} extra={` x${mult}`} />
                  ))
                ) : (
                  <span style={{ color: '#64748b' }}>Aucune faiblesse ciblée</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('league');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rawData, setRawData] = useState(null);
  const [frNames, setFrNames] = useState({ pokemon: {}, moves: {} });
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [showTypeChart, setShowTypeChart] = useState(false);
  const [owned, setOwned] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_OWNED_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showNormal, setShowNormal] = useState(true);
  const [showRegional, setShowRegional] = useState(true);
  const [showCostumes, setShowCostumes] = useState(false);
  const [showShadowPurified, setShowShadowPurified] = useState(true);
  const [showMega, setShowMega] = useState(true);

  const [dexSearch, setDexSearch] = useState('');
  const [dexType, setDexType] = useState('ALL');
  const [onlyOwned, setOnlyOwned] = useState(false);

  const [leagueTypes, setLeagueTypes] = useState([]);
  const [sortQueue, setSortQueue] = useState(['speed']);
  const [allowEliteCombo, setAllowEliteCombo] = useState(true);
  const [showTeamReco, setShowTeamReco] = useState(false);
  const [strictLead, setStrictLead] = useState(false);

  // Trio : remplacement manuel par slot + accordéon par slot
  const [teamOverrides, setTeamOverrides] = useState({});
  const [replacingSlot, setReplacingSlot] = useState(null);
  const [replaceQuery, setReplaceQuery] = useState('');
  const [expandedTeamSlot, setExpandedTeamSlot] = useState(null);

  function toggleSortCriterion(id) {
    setSortQueue((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((x) => x !== id);
        return next.length > 0 ? next : ['speed'];
      }
      return [...prev, id];
    });
  }

  const [leagueOwnedOnly, setLeagueOwnedOnly] = useState(true);
  const [expandedLeagueId, setExpandedLeagueId] = useState(null);
  const [expandedDexId, setExpandedDexId] = useState(null);
  const [dexLimit, setDexLimit] = useState(60);

  // Attaques PvP : tri par EPT, DPT, dégâts, énergie + sens
  const [moveKind, setMoveKind] = useState('fast');
  const [moveSearch, setMoveSearch] = useState('');
  const [moveSortBy, setMoveSortBy] = useState('name');
  const [moveSortDir, setMoveSortDir] = useState('desc');
  const [expandedMove, setExpandedMove] = useState(null);
  const [moveShowOwnedOnly, setMoveShowOwnedOnly] = useState(true);

  const ownedSet = useMemo(() => new Set(owned), [owned]);
  
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_OWNED_KEY, JSON.stringify(owned));
    } catch {}
  }, [owned]);

  async function loadData(force = false) {
    setLoading(true);
    setError('');
    try {
      if (!force) {
        const cachedRaw = localStorage.getItem(STORAGE_DATA_KEY);
        const cachedFr = localStorage.getItem(STORAGE_FR_KEY);
        if (cachedRaw) {
          setRawData(JSON.parse(cachedRaw));
          if (cachedFr) {
            try {
              setFrNames(JSON.parse(cachedFr));
            } catch {}
          }
          setLoading(false);
        }
      }

      const [resData, resFr] = await Promise.all([
        fetch(`./pogo-data.json?t=${Date.now()}`),
        fetch(`./fr-names.json?t=${Date.now()}`).catch(() => null),
      ]);

      if (!resData.ok) throw new Error(`HTTP ${resData.status} sur pogo-data.json`);
      const raw = await resData.json();
      setRawData(raw);
      try {
        localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(raw));
      } catch {}

      if (resFr && resFr.ok) {
        const fr = await resFr.json();
        setFrNames(fr);
        try {
          localStorage.setItem(STORAGE_FR_KEY, JSON.stringify(fr));
        } catch {}
      }
    } catch (err) {
      if (!rawData) {
        setError(`Impossible de charger la base (${err.message}).`);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(false);
  }, []);

  const data = useMemo(() => normalizePoGoData(rawData, frNames), [rawData, frNames]);

  const ownedCount = useMemo(() => {
    if (!data) return ownedSet.size;
    const validKeys = new Set(data.pokemons.map((p) => p.boxKey));
    let count = 0;
    for (const key of ownedSet) {
      if (validKeys.has(key)) count += 1;
    }
    return count;
  }, [data, ownedSet]);

  const visiblePokemons = useMemo(() => {
    if (!data) return [];
    return data.pokemons.filter((p) => {
      if (p.formKind === 'normal' && !showNormal) return false;
      if (p.formKind === 'regional' && !showRegional) return false;
      if (p.formKind === 'costume' && !showCostumes) return false;
      if ((p.formKind === 'shadow' || p.formKind === 'purified') && !showShadowPurified) {
        return false;
      }
      if (p.formKind === 'mega' && !showMega) return false;
      return true;
    });
  }, [data, showNormal, showRegional, showCostumes, showShadowPurified, showMega]);


  function toggleOwned(boxKey) {
    setOwned((prev) =>
      prev.includes(boxKey) ? prev.filter((x) => x !== boxKey) : [...prev, boxKey]
    );
  }

  function setOwnedForKeys(keys, shouldOwn) {
    const targetSet = new Set(keys);
    setOwned((prev) => {
      if (shouldOwn) {
        return Array.from(new Set([...prev, ...keys]));
      }
      return prev.filter((k) => !targetSet.has(k));
    });
  }

  function invertOwnedForKeys(keys) {
    const targetSet = new Set(keys);
    setOwned((prev) => {
      const prevSet = new Set(prev);
      const next = prev.filter((k) => !targetSet.has(k));
      for (const k of targetSet) {
        if (!prevSet.has(k)) next.push(k);
      }
      return next;
    });
  }

  function toggleLeagueType(t) {
    setLeagueTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  }

  const filteredDex = useMemo(() => {
    const rawQ = dexSearch.trim().toLowerCase();
    const q = rawQ.replace(/^#/, '');
    const isDexQuery = /^#?\d+$/.test(rawQ);

    return visiblePokemons.filter((p) => {
      if (onlyOwned && !ownedSet.has(p.boxKey)) return false;
      if (dexType !== 'ALL' && !p.types.includes(dexType)) return false;
      if (!q) return true;

      if (isDexQuery) {
        return String(p.dex) === q || String(p.dex).startsWith(q);
      }

      const normQ = normalizeText(q);
      return (
        normalizeText(p.name).includes(normQ) ||
        normalizeText(p.rawName).includes(normQ) ||
        `#${p.dex}`.includes(rawQ)
      );

    });
  }, [visiblePokemons, dexSearch, dexType, onlyOwned, ownedSet]);


  useEffect(() => {
    setDexLimit(60);
  }, [dexSearch, dexType, onlyOwned, showNormal, showRegional, showCostumes, showShadowPurified, showMega]);

  const leagueResults = useMemo(() => {
    if (!data) return [];
    const list = visiblePokemons
      .filter((p) => {
        if (leagueOwnedOnly && !ownedSet.has(p.boxKey)) return false;
        if (leagueTypes.length > 0 && !p.types.some((t) => leagueTypes.includes(t))) {
          return false;
        }
        return true;
      })
      .map((p) => {
        const fastObjects = p.fastMoves.map((n) => data.fastMap.get(n)).filter(Boolean);
        const chargedObjects = p.chargedMoves.map((n) => data.chargedMap.get(n)).filter(Boolean);

        const bestFastEpt = fastObjects.reduce((best, m) => (!best || m.ept > best.ept ? m : best), null);
        const bestFastDpt = fastObjects.reduce((best, m) => (!best || m.dpt > best.dpt ? m : best), null);
        const cheapestCharged = chargedObjects.reduce(
          (best, m) => (!best || (m.energy > 0 && m.energy < best.energy) ? m : best),
          null
        );
        const bestDpeCharged = chargedObjects.reduce((best, m) => (!best || m.dpe > best.dpe ? m : best), null);

        let turnsToCharge = Infinity;
        if (bestFastEpt && bestFastEpt.energy > 0 && cheapestCharged && cheapestCharged.energy > 0) {
          turnsToCharge = Math.ceil(cheapestCharged.energy / bestFastEpt.energy) * bestFastEpt.turns;
        }

        const { weak, resist } = getDefenseMultipliers(p.types);
        const weakCount = weak.length;
        const resistCount = resist.length;
        const strengthCount = getOffenseStrengths(p.types).length;
        const bestCombo = computeBestCombo(p, data.fastMap, data.chargedMap, allowEliteCombo, sortQueue[0]);


        return {
          ...p,
          bestFastEpt,
          bestFastDpt,
          cheapestCharged,
          bestDpeCharged,
          turnsToCharge,
          weakCount,
          resistCount,
          strengthCount,
          bestCombo,
        };
      });

    const comparators = {
      speed: (a, b) => a.turnsToCharge - b.turnsToCharge,
      dpt: (a, b) => (b.bestFastDpt?.dpt || 0) - (a.bestFastDpt?.dpt || 0),
      dpe: (a, b) => (b.bestDpeCharged?.dpe || 0) - (a.bestDpeCharged?.dpe || 0),
      min_weak: (a, b) => a.weakCount - b.weakCount,
      max_resist: (a, b) => b.resistCount - a.resistCount,
      max_strength: (a, b) => b.strengthCount - a.strengthCount,
    };

    list.sort((a, b) => {
      for (const key of sortQueue) {
        const cmp = comparators[key]?.(a, b) || 0;
        if (cmp !== 0) return cmp;
      }
      return a.dex - b.dex || a.name.localeCompare(b.name, 'fr');
    });

    return list;
  }, [data, visiblePokemons, leagueOwnedOnly, leagueTypes, sortQueue, ownedSet, allowEliteCombo]);

  useEffect(() => {
    setTeamOverrides({});
    setReplacingSlot(null);
    setExpandedTeamSlot(null);
  }, [leagueOwnedOnly, leagueTypes, strictLead, allowEliteCombo, showNormal, showRegional, showCostumes, showShadowPurified, showMega]);


  const recommendedTeam = useMemo(
    () => recommendTeam(leagueResults, 24, strictLead),
    [leagueResults, strictLead]
  );

  const activeTeam = useMemo(() => {
    if (!recommendedTeam) return null;
    const byId = new Map(leagueResults.map((p) => [p.id, p]));
    const members = recommendedTeam.members.map((baseMember, idx) => {
      const overrideId = teamOverrides[idx];
      if (overrideId && byId.has(overrideId)) return byId.get(overrideId);
      return baseMember;
    });
    const hasOverrides = Object.keys(teamOverrides).length > 0;
    const metrics = hasOverrides
      ? evaluateTrioMetrics(members)
      : {
          coveredCount: recommendedTeam.coveredCount,
          resistedCount: recommendedTeam.resistedCount,
          sharedWeaknesses: recommendedTeam.sharedWeaknesses,
          score: recommendedTeam.score,
        };
    return {
      members,
      hasOverrides,
      ...metrics,
    };
  }, [recommendedTeam, leagueResults, teamOverrides]);

  const replacementCandidates = useMemo(() => {
    if (replacingSlot === null || !activeTeam) return [];
    const otherIds = new Set(
      activeTeam.members.filter((_, idx) => idx !== replacingSlot).map((m) => m.id)
    );
    const normQ = normalizeText(replaceQuery.trim());
    return leagueResults
      .filter((p) => !otherIds.has(p.id))
      .filter(
        (p) =>
          !normQ ||
          normalizeText(p.name).includes(normQ) ||
          String(p.dex).includes(normQ)
      )
      .slice(0, 25);

  }, [replacingSlot, activeTeam, leagueResults, replaceQuery]);

  function handleMoveSortClick(metric) {
    if (moveSortBy === metric) {
      setMoveSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setMoveSortBy(metric);
      setMoveSortDir(metric === 'name' ? 'asc' : 'desc');
    }
    setExpandedMove(null);
  }

  const filteredMoves = useMemo(() => {
    if (!data) return [];
    const base = moveKind === 'fast' ? data.fastMoves : data.chargedMoves;
    const q = moveSearch.trim().toLowerCase();
    const normQ = normalizeText(q);
    const list = base.filter(
      (m) =>
        !normQ ||
        normalizeText(m.name).includes(normQ) ||
        normalizeText(m.rawName).includes(normQ)
    );

    const factor = moveSortDir === 'asc' ? 1 : -1;
    const sorted = [...list];
    sorted.sort((a, b) => {
      if (moveSortBy === 'name') {
        return a.name.localeCompare(b.name, 'fr') * factor;
      }
      const valA = Number(a[moveSortBy] ?? -Infinity);
      const valB = Number(b[moveSortBy] ?? -Infinity);
      if (valA !== valB) return (valA - valB) * factor;
      return a.name.localeCompare(b.name, 'fr');
    });
    return sorted;
  }, [data, moveKind, moveSearch, moveSortBy, moveSortDir]);

  const learnersByMove = useMemo(() => {
    if (!data || !expandedMove) return [];
    return visiblePokemons.filter((p) => {
      const hasMove =
        moveKind === 'fast'
          ? p.fastMoves.includes(expandedMove)
          : p.chargedMoves.includes(expandedMove);
      if (!hasMove) return false;
      if (moveShowOwnedOnly && !ownedSet.has(p.boxKey)) return false;
      return true;
    });
  }, [data, visiblePokemons, expandedMove, moveKind, moveShowOwnedOnly, ownedSet]);

  const updatedLabel = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : 'En attente';

  const leagueAccent = SORT_ACCENT[sortQueue[0]] || '#28a5a8';

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '8px 12px',
    borderRadius: 10,
    border: `1px solid ${UI_THEME.border}`,
    background: UI_THEME.inset,
    color: '#f1f5f9',
    fontSize: 14,
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: UI_THEME.bg,
        color: '#f1f5f9',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding:
          'max(10px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left))',
      }}
    >
      <div style={{ maxWidth: 960, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 14,
            padding: '12px 14px',
            borderRadius: 16,
            background: UI_THEME.surface,
            border: `1px solid ${UI_THEME.border}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                overflow: 'hidden',
                border: `1px solid ${UI_THEME.border}`,
                background: UI_THEME.inset,
                flexShrink: 0,
              }}
            >
              <img
                src="./icons/icon-192.png"
                alt="PokéKams"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <h1 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: '#f8fafc', lineHeight: 1.15 }}>
                PokéKams
              </h1>
              <button
                type="button"
                onClick={() => setTab('pokedex')}
                style={{
                  marginTop: 5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '4px 10px',
                  borderRadius: 999,
                  border: `1px solid ${UI_THEME.badgeGold}`,
                  background: UI_THEME.badgeGoldBg,
                  color: UI_THEME.badgeGoldText,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {ownedCount} {ownedCount > 1 ? 'Pokémons possédés' : 'Pokémon possédé'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              disabled
              title="Sauvegarde cloud Supabase (bientôt disponible)"
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                border: `1px solid ${UI_THEME.border}`,
                background: UI_THEME.inset,
                color: '#64748b',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
                opacity: 0.65,
              }}
            >
              <Cloud size={18} />
            </button>

            <button
              type="button"
              onClick={() => setShowToolsMenu(true)}
              aria-label="Outils"
              title="Outils"
              style={{
                height: 38,
                padding: '0 12px',
                borderRadius: 10,
                border: `1px solid ${UI_THEME.border}`,
                background: UI_THEME.surfaceAlt,
                color: '#f1f5f9',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Wrench size={16} />
              <span>Outils</span>
            </button>
          </div>
        </header>



        {error && (
          <div
            style={{
              marginBottom: 14,
              padding: 12,
              borderRadius: 12,
              background: '#450a0a',
              border: '1px solid #b91c1c',
              color: '#fecaca',
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        <nav
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            marginBottom: 14,
          }}
        >
          {[
            { id: 'league', label: 'Equipe', icon: UsersRound },
            { id: 'pokedex', label: `Pokémons`, icon: PawPrint },
            { id: 'moves', label: 'Attaques', icon: Zap },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                style={{
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '10px 8px',
                  borderRadius: 12,
                  border: active ? `1px solid ${UI_THEME.owned}` : `1px solid ${UI_THEME.border}`,
                  background: active ? UI_THEME.ownedBg : UI_THEME.surface,
                  color: active ? UI_THEME.ownedText : UI_THEME.textMuted,
                  boxShadow: active ? '0 0 0 1px rgba(243, 123, 31, 0.28)' : 'none',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                <Icon size={16} style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            alignItems: 'center',
            padding: '10px 14px',
            marginBottom: 14,
            borderRadius: 12,
            background: UI_THEME.surface,
            border: `1px solid ${UI_THEME.border}`,
            fontSize: 12,
            color: UI_THEME.textMuted,
          }}
        >
          <span style={{ color: UI_THEME.textMuted, fontWeight: 600 }}>Variantes :</span>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showNormal}
              onChange={(e) => setShowNormal(e.target.checked)}
              style={{ accentColor: '#28a5a8' }}
            />
            Classiques
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showRegional}
              onChange={(e) => setShowRegional(e.target.checked)}
              style={{ accentColor: '#28a5a8' }}
            />
            Régionales / Autres
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showShadowPurified}
              onChange={(e) => setShowShadowPurified(e.target.checked)}
              style={{ accentColor: '#28a5a8' }}
            />
            Obscur / Purifié
          </label>


          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showMega}
              onChange={(e) => setShowMega(e.target.checked)}
              style={{ accentColor: '#28a5a8' }}
            />
            Méga
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showCostumes}
              onChange={(e) => setShowCostumes(e.target.checked)}
              style={{ accentColor: '#28a5a8' }}
            />
            Formes costumées
          </label>
        </div>

        {tab === 'league' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: UI_THEME.surface,
                border: `1px solid ${UI_THEME.border}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <strong style={{ fontSize: 14 }}>Types autorisés dans la ligue</strong>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, color: UI_THEME.textMuted }}>
                    <input
                      type="checkbox"
                      checked={leagueOwnedOnly}
                      onChange={(e) => setLeagueOwnedOnly(e.target.checked)}
                      style={{ accentColor: '#28a5a8' }}
                    />
                    Mon Pokédex uniquement
                  </label>
                  <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, color: UI_THEME.textMuted }}>
                    <input
                      type="checkbox"
                      checked={allowEliteCombo}
                      onChange={(e) => setAllowEliteCombo(e.target.checked)}
                      style={{ accentColor: '#28a5a8' }}
                    />
                    Combos Élite
                  </label>

                  {leagueTypes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setLeagueTypes([])}
                      style={{
                        fontSize: 12,
                        color: '#7ee3e6',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      Tout effacer
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                {ALL_TYPES.map((t) => {
                  const selected = leagueTypes.includes(t);
                  const color = TYPE_COLORS[t];
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleLeagueType(t)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        cursor: 'pointer',
                        border: selected ? `1px solid ${color}` : `1px solid ${UI_THEME.border}`,
                        background: selected ? `${color}44` : UI_THEME.inset,
                        color: selected ? '#fff' : UI_THEME.textMuted,
                        fontWeight: selected ? 600 : 400,
                      }}
                    >
                      {TYPE_FR[t]}
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  paddingTop: 10,
                  borderTop: `1px solid ${UI_THEME.border}`,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: UI_THEME.textMuted, marginRight: 2 }}>Attaques :</span>
                  {[
                    { id: 'speed', label: 'Vitesse de chargement' },
                    { id: 'dpt', label: 'Dégâts / tour (DPT)' },
                    { id: 'dpe', label: 'Efficacité chargée (DPE)' },
                  ].map((opt) => {
                    const rank = sortQueue.indexOf(opt.id);
                    const active = rank !== -1;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleSortCriterion(opt.id)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          fontSize: 12,
                          cursor: 'pointer',
                          border: active ? '1px solid #28a5a8' : `1px solid ${UI_THEME.border}`,
                          background: active ? '#12363a' : UI_THEME.inset,
                          color: active ? '#7ee3e6' : UI_THEME.textMuted,
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        {active ? `${rank + 1}. ` : ''}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: UI_THEME.textMuted, marginRight: 2 }}>Types :</span>
                  {[
                    { id: 'min_weak', label: 'Moins de faiblesses' },
                    { id: 'max_resist', label: 'Plus de résistances' },
                    { id: 'max_strength', label: 'Plus de forces' },
                  ].map((opt) => {
                    const rank = sortQueue.indexOf(opt.id);
                    const active = rank !== -1;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleSortCriterion(opt.id)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          fontSize: 12,
                          cursor: 'pointer',
                          border: active ? '1px solid #38bdf8' : `1px solid ${UI_THEME.border}`,
                          background: active ? '#0c4a6e' : UI_THEME.inset,
                          color: active ? '#bae6fd' : UI_THEME.textMuted,
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        {active ? `${rank + 1}. ` : ''}
                        {opt.label}
                      </button>
                    );
                  })}

                  {(sortQueue.length > 1 || sortQueue[0] !== 'speed') && (
                    <button
                      type="button"
                      onClick={() => setSortQueue(['speed'])}
                      style={{
                        padding: '5px 9px',
                        borderRadius: 8,
                        fontSize: 12,
                        cursor: 'pointer',
                        border: `1px solid ${UI_THEME.border}`,
                        background: 'transparent',
                        color: UI_THEME.textMuted,
                        marginLeft: 'auto',
                      }}
                    >
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: 'linear-gradient(180deg, #152b42 0%, #172236 100%)',
                border: '1px solid #28a5a8',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong style={{ fontSize: 14 }}>Proposition d'équipe (trio équilibré)</strong>
                  {activeTeam && (
                    <div style={{ fontSize: 12, color: UI_THEME.textMuted, marginTop: 2 }}>
                      Couverture {activeTeam.coveredCount}/18 •{' '}
                      {activeTeam.sharedWeaknesses.length === 0
                        ? 'Aucune faiblesse partagée'
                        : `${activeTeam.sharedWeaknesses.length} faiblesse(s) commune(s)`}{' '}
                      • score {activeTeam.score}
                      {activeTeam.hasOverrides ? ' • modifié' : ''}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, color: UI_THEME.textMuted }}>
                    <input
                      type="checkbox"
                      checked={strictLead}
                      onChange={(e) => setStrictLead(e.target.checked)}
                      style={{ accentColor: '#28a5a8' }}
                    />
                    Lead ≤ 2 faiblesses
                  </label>

                  {activeTeam?.hasOverrides && (
                    <button
                      type="button"
                      onClick={() => {
                        setTeamOverrides({});
                        setReplacingSlot(null);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '6px 9px',
                        borderRadius: 8,
                        border: `1px solid ${UI_THEME.border}`,
                        background: UI_THEME.inset,
                        color: UI_THEME.textMuted,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      <RotateCcw size={13} />
                      Réinitialiser
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!activeTeam}
                    onClick={() => setShowTeamReco((v) => !v)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #28a5a8',
                      background: showTeamReco ? '#12363a' : UI_THEME.inset,
                      color: '#7ee3e6',
                      fontSize: 12,
                      cursor: activeTeam ? 'pointer' : 'not-allowed',
                      opacity: activeTeam ? 1 : 0.5,
                    }}
                  >
                    {activeTeam
                      ? showTeamReco
                        ? 'Masquer le trio'
                        : 'Afficher le trio'
                      : 'Pool < 3 Pokémon'}
                  </button>
                </div>
              </div>

              {showTeamReco && activeTeam && (
                <div
                  style={{
                    marginTop: 12,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: 10,
                  }}
                >
                  {activeTeam.members.map((m, idx) => {
                    const roles = ['Lead', 'Safe swap', 'Closer'];
                    const roleColor = ROLE_ACCENT[idx] || '#28a5a8';
                    const turnsLabel = Number.isFinite(m.turnsToCharge) ? `${m.turnsToCharge}t` : '—';
                    const isExpanded = expandedTeamSlot === idx;
                    const isReplacing = replacingSlot === idx;

                    return (
                      <div
                        key={`${idx}-${m.id}`}
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          background: UI_THEME.inset,
                          border: isExpanded || isReplacing ? '1px solid #28a5a8' : `1px solid ${UI_THEME.border}`,
                          borderLeft: `3px solid ${roleColor}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 11, color: roleColor, fontWeight: 700 }}>
                            {roles[idx] || `#${idx + 1}`}
                          </span>
                          <span style={{ fontSize: 11, color: '#94a3b8' }}>
                            #{m.dex} • {turnsLabel} • {m.weakCount ?? 0} faibl.
                          </span>
                        </div>

                        <div style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</div>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {m.types.map((t) => (
                            <TypeBadge key={t} type={t} />
                          ))}
                        </div>

                        {m.bestCombo && (
                          <div style={{ fontSize: 12, color: UI_THEME.textMuted, marginTop: 2 }}>
                            {m.bestCombo.fast.name} + {m.bestCombo.charged.name}
                            {m.bestCombo.usesElite ? ' (Élite)' : ''}
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => setExpandedTeamSlot(isExpanded ? null : idx)}
                            style={{
                              flex: 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 4,
                              padding: '5px 8px',
                              borderRadius: 8,
                              border: `1px solid ${UI_THEME.border}`,
                              background: UI_THEME.surfaceAlt,
                              color: '#f1f5f9',
                              fontSize: 12,
                              cursor: 'pointer',
                            }}
                          >
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            {isExpanded ? 'Replier' : 'Détails'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setReplacingSlot(isReplacing ? null : idx);
                              setReplaceQuery('');
                            }}
                            style={{
                              flex: 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 4,
                              padding: '5px 8px',
                              borderRadius: 8,
                              border: '1px solid #28a5a8',
                              background: isReplacing ? '#12363a' : UI_THEME.surface,
                              color: '#7ee3e6',
                              fontSize: 12,
                              cursor: 'pointer',
                            }}
                          >
                            {isReplacing ? <X size={14} /> : <Repeat size={14} />}
                            {isReplacing ? 'Fermer' : 'Remplacer'}
                          </button>
                        </div>

                        {isReplacing && (
                          <div
                            style={{
                              marginTop: 6,
                              padding: 8,
                              borderRadius: 10,
                              background: UI_THEME.surface,
                              border: `1px solid ${UI_THEME.border}`,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 6,
                            }}
                          >
                            <input
                              value={replaceQuery}
                              onChange={(e) => setReplaceQuery(e.target.value)}
                              placeholder="Filtrer un remplaçant..."
                              style={{ ...inputStyle, padding: '6px 8px', fontSize: 12 }}
                            />
                            <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
                              {replacementCandidates.map((cand) => (
                                <button
                                  key={cand.id}
                                  type="button"
                                  onClick={() => {
                                    setTeamOverrides((prev) => ({ ...prev, [idx]: cand.id }));
                                    setReplacingSlot(null);
                                  }}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '6px 8px',
                                    borderRadius: 8,
                                    border: `1px solid ${UI_THEME.border}`,
                                    background: UI_THEME.inset,
                                    color: '#f1f5f9',
                                    fontSize: 12,
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  <span>#{cand.dex} {cand.name}</span>
                                  <span style={{ color: '#94a3b8', fontSize: 11 }}>
                                    {Number.isFinite(cand.turnsToCharge) ? `${cand.turnsToCharge}t` : '—'} • {cand.weakCount}f
                                  </span>
                                </button>
                              ))}
                              {replacementCandidates.length === 0 && (
                                <div style={{ fontSize: 12, color: '#64748b', padding: 4 }}>
                                  Aucun candidat compatible.
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {isExpanded && (
                          <PokemonDetails
                            pokemon={m}
                            data={data}
                            allowEliteCombo={allowEliteCombo}
                            primarySort={sortQueue[0]}
                          />

                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ fontSize: 13, color: UI_THEME.textMuted }}>
              {leagueResults.length} Pokémon correspondant{leagueResults.length > 1 ? 's' : ''} (clique pour déplier les détails)
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {leagueResults.slice(0, 60).map((p) => {
                const open = expandedLeagueId === p.id;
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: open ? UI_THEME.surfaceAlt : UI_THEME.surface,
                      border: open ? `1px solid ${leagueAccent}` : `1px solid ${UI_THEME.border}`,
                      borderLeft: `4px solid ${leagueAccent}`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedLeagueId(open ? null : p.id)}
                      style={{
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        padding: 0,
                        textAlign: 'left',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          #{p.dex} {p.name}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                          {p.types.map((t) => (
                            <TypeBadge key={t} type={t} />
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ textAlign: 'right', fontSize: 12, color: UI_THEME.textMuted }}>
                          {sortQueue[0] === 'speed' && (
                            <>
                              {Number.isFinite(p.turnsToCharge) ? (
                                <div>
                                  <strong style={{ color: '#7ee3e6' }}>{p.turnsToCharge} tours</strong> (
                                  {(p.turnsToCharge * 0.5).toFixed(1)}s)
                                </div>
                              ) : (
                                <div>—</div>
                              )}
                              <div style={{ color: '#94a3b8' }}>
                                {p.bestFastEpt?.name || '—'} → {p.cheapestCharged?.name || '—'}
                              </div>
                            </>
                          )}

                          {sortQueue[0] === 'dpt' && (
                            <>
                              <div>
                                <strong style={{ color: '#f87171' }}>
                                  {p.bestFastDpt ? `${p.bestFastDpt.dpt} DPT` : '—'}
                                </strong>
                              </div>
                              <div style={{ color: '#94a3b8' }}>{p.bestFastDpt?.name || '—'}</div>
                            </>
                          )}

                          {sortQueue[0] === 'dpe' && (
                            <>
                              <div>
                                <strong style={{ color: '#c084fc' }}>
                                  {p.bestDpeCharged ? `${p.bestDpeCharged.dpe} DPE` : '—'}
                                </strong>
                              </div>
                              <div style={{ color: '#94a3b8' }}>{p.bestDpeCharged?.name || '—'}</div>
                            </>
                          )}

                          {sortQueue[0] === 'min_weak' && (
                            <>
                              <div>
                                <strong style={{ color: '#38bdf8' }}>{p.weakCount} faiblesses</strong>
                              </div>
                              <div style={{ color: '#94a3b8' }}>
                                {p.resistCount} résist. • {p.bestFastEpt?.ept ?? '—'} EPT
                              </div>
                            </>
                          )}

                          {sortQueue[0] === 'max_resist' && (
                            <>
                              <div>
                                <strong style={{ color: '#34d399' }}>{p.resistCount} résistances</strong>
                              </div>
                              <div style={{ color: '#94a3b8' }}>
                                {p.weakCount} faibl. • {p.bestFastEpt?.ept ?? '—'} EPT
                              </div>
                            </>
                          )}

                          {sortQueue[0] === 'max_strength' && (
                            <>
                              <div>
                                <strong style={{ color: '#fbbf24' }}>{p.strengthCount} forces</strong>
                              </div>
                              <div style={{ color: '#94a3b8' }}>
                                {p.weakCount} faibl. • {p.bestFastEpt?.ept ?? '—'} EPT
                              </div>
                            </>
                          )}
                        </div>

                        {open ? <ChevronUp size={18} color="#7ee3e6" /> : <ChevronDown size={18} color="#94a3b8" />}
                      </div>
                    </button>

                    {open && (
                      <PokemonDetails
                        pokemon={p}
                        data={data}
                        allowEliteCombo={allowEliteCombo}
                        primarySort={sortQueue[0]}
                      />
                    )}

                  </div>
                );
              })}
            </div>
          </section>
        )}

        {tab === 'pokedex' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: UI_THEME.surface,
                border: `1px solid ${UI_THEME.border}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: '#f8fafc' }}>
                  Coche les Pokémon que tu possèdes
                </div>
                <div style={{ fontSize: 12, color: UI_THEME.textMuted }}>
                  {filteredDex.length} / {data?.pokemons.length || 0} Pokémon affichés
                </div>

              </div>

              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 10, top: 10, color: '#64748b' }}
                />
                <input
                  value={dexSearch}
                  onChange={(e) => setDexSearch(e.target.value)}
                  placeholder="Rechercher dans ton Pokédex (FR ou EN)..."
                  style={{ ...inputStyle, padding: '8px 12px 8px 34px' }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <select
                  value={dexType}
                  onChange={(e) => setDexType(e.target.value)}
                  style={{
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: `1px solid ${UI_THEME.border}`,
                    background: UI_THEME.inset,
                    color: '#f1f5f9',
                    fontSize: 13,
                  }}
                >
                  <option value="ALL">Tous les types</option>
                  {ALL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {TYPE_FR[t]}
                    </option>
                  ))}
                </select>

                <label
                  style={{
                    fontSize: 13,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: UI_THEME.textMuted,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={onlyOwned}
                    onChange={(e) => setOnlyOwned(e.target.checked)}
                    style={{ accentColor: UI_THEME.owned }}
                  />
                  Cochés uniquement
                </label>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  alignItems: 'center',
                  paddingTop: 8,
                  borderTop: `1px solid ${UI_THEME.border}`,
                  fontSize: 12,
                }}
              >
                <button
                  type="button"
                  onClick={() => setOwnedForKeys(filteredDex.map((p) => p.boxKey), true)}
                  style={{
                    padding: '5px 9px',
                    borderRadius: 8,
                    border: `1px solid ${UI_THEME.owned}`,
                    background: UI_THEME.ownedBg,
                    color: UI_THEME.ownedText,
                    cursor: 'pointer',
                  }}
                >
                  Tout cocher
                </button>
                <button
                  type="button"
                  onClick={() => setOwnedForKeys(filteredDex.map((p) => p.boxKey), false)}
                  style={{
                    padding: '5px 9px',
                    borderRadius: 8,
                    border: `1px solid ${UI_THEME.border}`,
                    background: UI_THEME.inset,
                    color: UI_THEME.textMuted,
                    cursor: 'pointer',
                  }}
                >
                  Tout décocher
                </button>
                <button
                  type="button"
                  onClick={() => invertOwnedForKeys(filteredDex.map((p) => p.boxKey))}
                  style={{
                    padding: '5px 9px',
                    borderRadius: 8,
                    border: `1px solid ${UI_THEME.accent}`,
                    background: UI_THEME.accentBg,
                    color: UI_THEME.accentText,
                    cursor: 'pointer',
                  }}
                >
                  Inverser
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredDex.slice(0, dexLimit).map((p) => {
                const isOwned = ownedSet.has(p.boxKey);
                const open = expandedDexId === p.id;
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: open ? UI_THEME.surfaceAlt : UI_THEME.surface,
                      border: open
                        ? `1px solid ${UI_THEME.accent}`
                        : isOwned
                        ? `1px solid ${UI_THEME.owned}`
                        : `1px solid ${UI_THEME.border}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleOwned(p.boxKey)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          background: 'none',
                          border: 'none',
                          color: 'inherit',
                          cursor: 'pointer',
                          padding: 0,
                          textAlign: 'left',
                        }}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 6,
                            border: isOwned ? `1px solid ${UI_THEME.owned}` : `1px solid ${UI_THEME.border}`,
                            background: isOwned ? UI_THEME.ownedBg : UI_THEME.inset,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {isOwned && <Check size={15} color={UI_THEME.owned} />}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>
                            #{p.dex} {p.name}
                          </div>
                          <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                            {p.types.map((t) => (
                              <TypeBadge key={t} type={t} />
                            ))}
                          </div>
                        </div>
                      </button>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {isOwned && (
                          <span
                            style={{
                              fontSize: 11,
                              padding: '3px 8px',
                              borderRadius: 999,
                              background: UI_THEME.ownedBg,
                              border: `1px solid ${UI_THEME.owned}`,
                              color: UI_THEME.ownedText,
                            }}
                          >
                            Possédé
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedDexId(open ? null : p.id)}
                          aria-label={open ? 'Replier les détails' : 'Déplier les détails'}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#94a3b8',
                            cursor: 'pointer',
                            padding: 4,
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          {open ? <ChevronUp size={18} color={UI_THEME.accentText} /> : <ChevronDown size={18} />}
                        </button>
                      </div>
                    </div>

                    {open && (
                      <PokemonDetails
                        pokemon={p}
                        data={data}
                        allowEliteCombo={allowEliteCombo}
                        primarySort={sortQueue[0]}
                      />
                    )}

                  </div>
                );
              })}
            </div>

            {filteredDex.length > dexLimit && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 4 }}>
                <button
                  type="button"
                  onClick={() => setDexLimit((n) => n + 150)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: 10,
                    border: `1px solid ${UI_THEME.border}`,
                    background: UI_THEME.surfaceAlt,
                    color: '#f1f5f9',
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  Afficher 150 de plus ({filteredDex.length - dexLimit} restants)
                </button>
                <button
                  type="button"
                  onClick={() => setDexLimit(filteredDex.length)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: 10,
                    border: `1px solid ${UI_THEME.accent}`,
                    background: UI_THEME.accentBg,
                    color: UI_THEME.accentText,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  Tout afficher ({filteredDex.length})
                </button>
              </div>
            )}
          </section>
        )}


        {tab === 'moves' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: UI_THEME.surface,
                border: `1px solid ${UI_THEME.border}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    setMoveKind('fast');
                    setExpandedMove(null);
                    if (moveSortBy === 'ept') setMoveSortBy('name');
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: moveKind === 'fast' ? '1px solid #28a5a8' : `1px solid ${UI_THEME.border}`,
                    background: moveKind === 'fast' ? '#12363a' : UI_THEME.inset,
                    color: moveKind === 'fast' ? '#7ee3e6' : UI_THEME.textMuted,
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  Immédiates ({data?.fastMoves.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoveKind('charged');
                    setExpandedMove(null);
                    if (moveSortBy === 'ept') setMoveSortBy('energy');
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: moveKind === 'charged' ? '1px solid #28a5a8' : `1px solid ${UI_THEME.border}`,
                    background: moveKind === 'charged' ? '#12363a' : UI_THEME.inset,
                    color: moveKind === 'charged' ? '#7ee3e6' : UI_THEME.textMuted,
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  Chargées ({data?.chargedMoves.length || 0})
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: UI_THEME.textMuted, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <ArrowUpDown size={13} /> Trier :
                </span>
                {[
                  ...(moveKind === 'fast' ? [{ id: 'ept', label: 'EPT' }] : []),
                  ...(moveKind === 'fast' ? [{ id: 'dpt', label: 'DPT' }] : []),
                  { id: 'power', label: 'Dégâts' },
                  { id: 'energy', label: 'Énergie' },
                  { id: 'name', label: 'Nom' },
                ].map((opt) => {
                  const active = moveSortBy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleMoveSortClick(opt.id)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        fontSize: 12,
                        cursor: 'pointer',
                        border: active ? '1px solid #28a5a8' : `1px solid ${UI_THEME.border}`,
                        background: active ? '#12363a' : UI_THEME.inset,
                        color: active ? '#7ee3e6' : UI_THEME.textMuted,
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      {opt.label} {active ? (moveSortDir === 'desc' ? '▼' : '▲') : ''}
                    </button>
                  );
                })}
              </div>

              <input
                value={moveSearch}
                onChange={(e) => setMoveSearch(e.target.value)}
                placeholder="Rechercher une attaque (FR ou EN)..."
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredMoves.map((m) => {
                const open = expandedMove === m.id;
                return (
                  <div
                    key={m.id}
                    style={{
                      borderRadius: 12,
                      background: open ? UI_THEME.surfaceAlt : UI_THEME.surface,
                      border: open ? '1px solid #28a5a8' : `1px solid ${UI_THEME.border}`,
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedMove(open ? null : m.id)}
                      style={{
                        width: '100%',
                        padding: 12,
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        textAlign: 'left',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 14 }}>{m.name}</strong>
                          <TypeBadge type={m.type} />
                        </div>
                        <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                          {moveKind === 'fast'
                            ? `Dégâts ${m.power} • Énergie +${m.energy} • ${m.turns}t • DPT ${m.dpt} • EPT ${m.ept}`
                            : `Dégâts ${m.power} • Coût ${m.energy} Én. • DPE ${m.dpe}`}
                        </div>
                      </div>
                      {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>

                    {open && (
                      <div
                        style={{
                          padding: 12,
                          borderTop: `1px solid ${UI_THEME.border}`,
                          background: UI_THEME.inset,
                          fontSize: 13,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 8,
                            flexWrap: 'wrap',
                            gap: 8,
                          }}
                        >
                          <span style={{ color: UI_THEME.textMuted }}>
                            Pokémon compatibles ({learnersByMove.length})
                          </span>
                          <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, color: UI_THEME.textMuted }}>
                            <input
                              type="checkbox"
                              checked={moveShowOwnedOnly}
                              onChange={(e) => setMoveShowOwnedOnly(e.target.checked)}
                              style={{ accentColor: '#28a5a8' }}
                            />
                            Dans mon Pokédex uniquement
                          </label>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {learnersByMove.slice(0, 60).map((p) => {
                            const stab = p.types.includes(m.type);
                            const isElite =
                              moveKind === 'fast'
                                ? (p.eliteFastMoves || []).includes(m.id)
                                : (p.eliteChargedMoves || []).includes(m.id);
                            return (
                              <span
                                key={p.id}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '4px 8px',
                                  borderRadius: 8,
                                  background: UI_THEME.surfaceAlt,
                                  border: isElite
                                    ? '1px solid #a855f7'
                                    : stab
                                    ? '1px solid #f59e0b'
                                    : `1px solid ${UI_THEME.border}`,
                                  fontSize: 12,
                                }}
                              >
                                {p.name}
                                {stab && <Sparkles size={12} color="#fbbf24" title="STAB" />}
                                {isElite && <EliteBadge />}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
              {showToolsMenu && (
        <div
          onClick={() => setShowToolsMenu(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 45,
            background: 'rgba(2, 6, 23, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 12,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 420,
              borderRadius: 16,
              padding: 16,
              background: UI_THEME.surface,
              border: `1px solid ${UI_THEME.border}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <strong style={{ fontSize: 15 }}>Outils</strong>
              <button
                type="button"
                onClick={() => setShowToolsMenu(false)}
                style={{
                  background: UI_THEME.inset,
                  border: `1px solid ${UI_THEME.border}`,
                  color: '#f1f5f9',
                  borderRadius: 8,
                  padding: '4px 8px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowToolsMenu(false);
                setShowTypeChart(true);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 12,
                border: `1px solid ${UI_THEME.border}`,
                background: UI_THEME.inset,
                color: '#f8fafc',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Shield size={18} color="#38bdf8" />
              <div>
                <div>Forces et Faiblesses</div>
                <div style={{ fontSize: 12, fontWeight: 400, color: UI_THEME.textMuted }}>
                  Forces et faiblesses pour 1 ou 2 types
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                loadData(true);
                setShowToolsMenu(false);
              }}
              disabled={loading}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 12,
                border: `1px solid ${UI_THEME.border}`,
                background: UI_THEME.inset,
                color: '#f8fafc',
                fontSize: 14,
                fontWeight: 600,
                cursor: loading ? 'wait' : 'pointer',
                opacity: loading ? 0.7 : 1,
                textAlign: 'left',
              }}
            >
              <RefreshCw size={18} color="#28a5a8" />
              <div>
                <div>{loading ? 'Synchronisation…' : 'Synchroniser la base'}</div>
                <div style={{ fontSize: 12, fontWeight: 400, color: UI_THEME.textMuted }}>
                  {data
                    ? `${data.pokemons.length} Pokémon • ${
                        data.fastMoves.length + data.chargedMoves.length
                      } attaques • MàJ ${updatedLabel}`
                    : 'Chargement de la base PoGoAPI…'}
                </div>

              </div>
            </button>

            <button
              type="button"
              disabled
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 12,
                border: `1px solid ${UI_THEME.border}`,
                background: UI_THEME.inset,
                color: '#94a3b8',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'not-allowed',
                opacity: 0.7,
                textAlign: 'left',
              }}
            >
              <Save size={18} color="#fbbf24" />
              <div>
                <div>Sauvegarde (bientôt disponible)</div>
                <div style={{ fontSize: 12, fontWeight: 400, color: '#64748b' }}>
                  Connexion Supabase & partage de box
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      <TypeChartModal open={showTypeChart} onClose={() => setShowTypeChart(false)} />

      </div>
    </div>
  );
}
