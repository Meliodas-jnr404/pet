import { useEffect, useMemo, useState } from 'react'

type StatKey = 'hunger' | 'happiness' | 'energy' | 'hygiene'

type PetState = {
  name: string
  hunger: number
  happiness: number
  energy: number
  hygiene: number
  lastUpdated: number
}

type StatDefinition = {
  key: StatKey
  label: string
  accent: string
}

type StatBarProps = {
  label: string
  value: number
  accent: string
}

type ActionButtonProps = {
  label: string
  onClick: () => void
  variant?: 'primary' | 'secondary'
}

const clamp = (value: number, min: number, max: number) => {
  if (value < min) return min
  if (value > max) return max
  return value
}

const createInitialPetState = (): PetState => {
  const now = Date.now()
  const fallback: PetState = {
    name: 'Mochi',
    hunger: 80,
    happiness: 90,
    energy: 85,
    hygiene: 85,
    lastUpdated: now,
  }

  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem('virtual-pet-state')
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as PetState
        return { ...parsed, lastUpdated: now }
      } catch {
        return fallback
      }
    }
  }

  return fallback
}

const statDefinitions: StatDefinition[] = [
  { key: 'hunger', label: 'Hunger', accent: '#ffb347' },
  { key: 'happiness', label: 'Happiness', accent: '#ff7eb3' },
  { key: 'energy', label: 'Energy', accent: '#7cd4ff' },
  { key: 'hygiene', label: 'Hygiene', accent: '#a7ffae' },
]

const StatBar = ({ label, value, accent }: StatBarProps) => {
  return (
    <div className="stat">
      <div className="stat-header">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{Math.round(value)}%</span>
      </div>
      <div className="stat-bar">
        <div
          className="stat-bar-fill"
          style={{ width: `${clamp(value, 0, 100)}%`, backgroundColor: accent }}
        />
      </div>
    </div>
  )
}

const ActionButton = ({ label, onClick, variant = 'primary' }: ActionButtonProps) => {
  return (
    <button className={`action-button action-button-${variant}`} onClick={onClick}>
      {label}
    </button>
  )
}

function App() {
  const [pet, setPet] = useState<PetState>(() => createInitialPetState())

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('virtual-pet-state', JSON.stringify(pet))
  }, [pet])

  useEffect(() => {
    const tickIntervalMs = 2000

    const tick = () => {
      setPet(previous => {
        const now = Date.now()
        const elapsedSeconds = (now - previous.lastUpdated) / 1000
        if (elapsedSeconds <= 0) return previous

        const hungerDecayPerSecond = 1
        const happinessDecayPerSecond = 0.7
        const energyDecayPerSecond = 0.6
        const hygieneDecayPerSecond = 0.5

        const nextHunger = clamp(previous.hunger - hungerDecayPerSecond * elapsedSeconds, 0, 100)
        const nextHappiness = clamp(previous.happiness - happinessDecayPerSecond * elapsedSeconds, 0, 100)
        const nextEnergy = clamp(previous.energy - energyDecayPerSecond * elapsedSeconds, 0, 100)
        const nextHygiene = clamp(previous.hygiene - hygieneDecayPerSecond * elapsedSeconds, 0, 100)

        if (
          nextHunger === previous.hunger &&
          nextHappiness === previous.happiness &&
          nextEnergy === previous.energy &&
          nextHygiene === previous.hygiene
        ) {
          return { ...previous, lastUpdated: now }
        }

        return {
          ...previous,
          hunger: nextHunger,
          happiness: nextHappiness,
          energy: nextEnergy,
          hygiene: nextHygiene,
          lastUpdated: now,
        }
      })
    }

    const intervalId = window.setInterval(tick, tickIntervalMs)
    return () => window.clearInterval(intervalId)
  }, [])

  const mood = useMemo(() => {
    const average = (pet.hunger + pet.happiness + pet.energy + pet.hygiene) / 4
    if (average > 80) return { label: 'Thriving', emoji: '😄' }
    if (average > 60) return { label: 'Happy', emoji: '🙂' }
    if (average > 40) return { label: 'Okay', emoji: '😐' }
    if (average > 20) return { label: 'Needs attention', emoji: '😟' }
    return { label: 'In trouble', emoji: '😢' }
  }, [pet.energy, pet.happiness, pet.hunger, pet.hygiene])

  const handleFeed = () => {
    setPet(previous => ({
      ...previous,
      hunger: clamp(previous.hunger + 25, 0, 100),
      happiness: clamp(previous.happiness + 5, 0, 100),
    }))
  }

  const handlePlay = () => {
    setPet(previous => ({
      ...previous,
      happiness: clamp(previous.happiness + 20, 0, 100),
      energy: clamp(previous.energy - 15, 0, 100),
      hygiene: clamp(previous.hygiene - 10, 0, 100),
    }))
  }

  const handleSleep = () => {
    setPet(previous => ({
      ...previous,
      energy: clamp(previous.energy + 30, 0, 100),
      hunger: clamp(previous.hunger - 10, 0, 100),
    }))
  }

  const handleClean = () => {
    setPet(previous => ({
      ...previous,
      hygiene: clamp(previous.hygiene + 30, 0, 100),
      happiness: clamp(previous.happiness + 5, 0, 100),
    }))
  }

  return (
    <div className="app">
      <div className="app-shell">
        <header className="app-header">
          <div className="app-title">
            <span className="app-title-pill">Virtual Pet</span>
            <h1>{pet.name}</h1>
          </div>
          <div className="app-mood">
            <span className="app-mood-emoji">{mood.emoji}</span>
            <span className="app-mood-label">{mood.label}</span>
          </div>
        </header>

        <main className="app-main">
          <section className="pet-panel">
            <div className="pet-card">
              <div className="pet-figure-wrapper">
                <div className="pet-orbit" />
                <div className="pet-figure">
                  <span className="pet-emoji">🐾</span>
                </div>
              </div>
              <div className="pet-caption">Take care of your buddy to keep them happy</div>
            </div>

            <section className="stats-panel">
              <h2 className="panel-title">Stats</h2>
              <div className="stats-grid">
                {statDefinitions.map(stat => (
                  <StatBar
                    key={stat.key}
                    label={stat.label}
                    value={pet[stat.key]}
                    accent={stat.accent}
                  />
                ))}
              </div>
            </section>
          </section>

          <section className="actions-panel">
            <h2 className="panel-title">Actions</h2>
            <div className="actions-grid">
              <ActionButton label="Feed" onClick={handleFeed} />
              <ActionButton label="Play" onClick={handlePlay} />
              <ActionButton label="Sleep" onClick={handleSleep} variant="secondary" />
              <ActionButton label="Clean" onClick={handleClean} variant="secondary" />
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
