import { useState } from 'react'

// Team logo if there is one, otherwise a coloured tile with the first letter
function TeamLogo({ team, size = 40, glass = false }) {
    const [bad, setbad] = useState(null)   // remembers a logo link that failed to load
    const style = { width: size, height: size, borderRadius: size * 0.28, fontSize: size * 0.45 }
    if (team.logo && bad !== team.logo) {
        return <img className='tlogo' style={style} src={team.logo} alt={team.name} onError={() => setbad(team.logo)} />
    }
    return <div className='tlogo letter' style={{ ...style, background: glass ? 'rgba(255,255,255,.22)' : team.color }}>{team.name[0].toUpperCase()}</div>
}

export default TeamLogo
