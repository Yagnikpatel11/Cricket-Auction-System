import { useState } from 'react'

const COLORS = ["#6366f1", "#ec4899", "#14b8a6", "#f59e0b", "#3b82f6", "#a855f7", "#ef4444", "#22c55e"]
const colorFor = (s) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]

// Photo if there is one, otherwise a coloured circle with the first letter
function Avatar({ player, size = 40, color }) {
    const [bad, setbad] = useState(null)   // remembers a photo link that failed to load
    const style = { width: size, height: size, fontSize: size * 0.42, background: color || colorFor(player.name) }
    if (player.photo && bad !== player.photo) {
        return <img className='avatar' style={style} src={player.photo} alt={player.name} onError={() => setbad(player.photo)} />
    }
    return <div className='avatar' style={style}>{player.name[0].toUpperCase()}</div>
}

export default Avatar
