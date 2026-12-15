import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { fmt, fmtBase, ROLE_ICON } from '../constants'
import Avatar from './avatar'
import TeamLogo from './teamlogo'
import Icon from './icons'

function Auctionroom({ notify }) {
    const [state, setstate] = useState(null)
    const [teams, setteams] = useState([])
    const [pending, setpending] = useState([])
    const [unsoldList, setunsoldList] = useState([])
    const [busy, setbusy] = useState(false)
    const [pick, setpick] = useState("")
    const [inc, setinc] = useState("")
    const [sale, setsale] = useState(null)   // full-screen SOLD animation

    const load = useCallback(async () => {
        try {
            const [s, t, p, u] = await Promise.all([api('/auction/state'), api('/teams'), api('/players?status=pending'), api('/players?status=unsold')])
            setstate(s); setteams(t); setpending(p); setunsoldList(u); setinc(String(s.increment))
        } catch (e) { notify(e.message, 'error') }
    }, [notify])
    useEffect(() => { load() }, [load])

    useEffect(() => {
        if (!sale) return
        const t = setTimeout(() => setsale(null), 3200)
        return () => clearTimeout(t)
    }, [sale])

    // run one admin action, then refresh the screen
    const act = async (path, body, message, method = 'POST') => {
        setbusy(true)
        try {
            const data = await api(`/auction/${path}`, { method, body })
            if (message) notify(message)
            else if (data && data.message) notify(data.message)
            await load()
            setbusy(false)
            return true
        } catch (e) { notify(e.message, 'error') }
        setbusy(false)
        return false
    }

    const fullscreen = () =>
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()

    if (!state) return <p className='muted'>Loading auction...</p>

    const { currentPlayer: player, leadingTeam: leader, counts, lastTeam } = state
    const nextBid = state.bids.length ? state.currentBid + state.increment : (state.currentBid > 0 ? state.currentBid : state.increment)

    const head = (sub) => (
        <div className='page-head'>
            <div><div className='kicker'>Live</div><h1>Auction room</h1><p className='muted'>{sub}</p></div>
            <button className='btn ghost' onClick={fullscreen}><Icon name='expand' size={18} /> Fullscreen</button>
        </div>
    )

    // ---------- No player on stage ----------
    if (!player) {
        const waitingDone = counts.pending === 0
        const nothingLeft = waitingDone && counts.unsold === 0
        return (
            <>
                {head("Run the auction from here")}
                <div className='stats'>
                    <div className='card stat'><div className='stat-value'>{counts.pending}</div><div className='muted'>Waiting</div></div>
                    <div className='card stat'><div className='stat-value ok'>{counts.sold}</div><div className='muted'>Sold</div></div>
                    <div className='card stat'><div className='stat-value warn'>{counts.unsold}</div><div className='muted'>Unsold</div></div>
                </div>

                {lastTeam && (
                    <div className='card lastteam' style={{ '--c': lastTeam.team.color }}>
                        <TeamLogo team={lastTeam.team} size={60} />
                        <div className='grow'>
                            <h3>Only {lastTeam.team.name} can still buy players</h3>
                            <p className='muted small'>All other squads are full. {lastTeam.team.name} has {lastTeam.slots} free slot{lastTeam.slots > 1 ? "s" : ""} and {lastTeam.remaining} player{lastTeam.remaining > 1 ? "s are" : " is"} left. The remaining players go to this team at their base price.</p>
                        </div>
                        <button className='btn primary' disabled={busy}
                            onClick={() => window.confirm(`Give the remaining players to ${lastTeam.team.name} at base price?`) && act('assign-remaining', null, null)}>
                            Give them to {lastTeam.team.name}
                        </button>
                    </div>
                )}

                <div className='card ready'>
                    <div className='ball' />
                    {nothingLeft ? (
                        <>
                            <h2>{counts.sold ? "That's a wrap! 🎉" : "No players yet"}</h2>
                            <p className='muted'>{counts.sold ? "Check the Teams tab for the final squads." : "Add teams and players first, then come back."}</p>
                        </>
                    ) : waitingDone ? (
                        <>
                            <h2>Waiting list finished</h2>
                            <p className='muted'>{counts.unsold} unsold player{counts.unsold > 1 ? "s" : ""} can be auctioned again. Pick one below.</p>
                        </>
                    ) : (
                        <>
                            <h2>Ready when you are</h2>
                            <p className='muted'>{counts.pending} player{counts.pending > 1 ? "s" : ""} waiting for the hammer</p>
                            <button className='btn primary big' disabled={busy || teams.length === 0}
                                onClick={() => act('start', {}, null)}>Bring next player</button>
                            {teams.length === 0 && <p className='muted small'>Add at least one team first.</p>}
                        </>
                    )}

                    {!nothingLeft && (
                        <div className='pick-row'>
                            <select value={pick} onChange={(e) => setpick(e.target.value)}>
                                <option value="">Or choose a specific player...</option>
                                {pending.length > 0 && <optgroup label='Waiting'>
                                    {pending.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.role})</option>)}
                                </optgroup>}
                                {unsoldList.length > 0 && <optgroup label='Unsold (retry)'>
                                    {unsoldList.map((p) => <option key={p._id} value={p._id}>↻ {p.name} ({p.role})</option>)}
                                </optgroup>}
                            </select>
                            <button className='btn ghost' disabled={!pick || busy || teams.length === 0}
                                onClick={() => { act('start', { playerId: pick }); setpick("") }}>Start</button>
                        </div>
                    )}
                    <button className='link-danger' onClick={() => window.confirm("Reset the whole auction? All players go back to waiting and all purses are refilled.") && act('reset', null, "Auction reset")}>
                        Reset whole auction
                    </button>
                </div>

                {unsoldList.length > 0 && (
                    <div className='card unsold-panel'>
                        <div className='unsold-head'>
                            <div><h3>Unsold players</h3><p className='muted small'>Bring any of them back to the stage at any time</p></div>
                            <button className='btn small ghost' disabled={busy}
                                onClick={() => act('requeue-unsold', null, "All unsold players are back in the waiting list")}>
                                Move all to waiting list
                            </button>
                        </div>
                        {unsoldList.map((p) => (
                            <div className='unsold-row' key={p._id}>
                                <Avatar player={p} size={40} />
                                <div className='grow'><div className='name'>{p.name}</div><div className='muted small'>{ROLE_ICON[p.role]} {p.role} · {fmtBase(p.basePrice)}</div></div>
                                <button className='btn small primary' disabled={busy || teams.length === 0}
                                    onClick={() => act('start', { playerId: p._id })}>↻ Retry now</button>
                                <button className='btn small ghost' disabled={busy}
                                    onClick={() => act(`requeue/${p._id}`, null, `${p.name} is back in the waiting list`)}>To waiting</button>
                            </div>
                        ))}
                    </div>
                )}
                {sale && <SaleOverlay sale={sale} onclose={() => setsale(null)} />}
            </>
        )
    }

    // ---------- Player on stage ----------
    const sold = async () => {
        const snapshot = { player, team: leader, price: state.currentBid }
        if (await act('sold', null, null)) setsale(snapshot)
    }

    return (
        <>
            {head(`${counts.pending - 1} more waiting · ${counts.sold} sold · ${counts.unsold} unsold`)}

            <div className='room'>
                <div>
                    <section className='stage' style={{ '--team': leader ? leader.color : 'var(--accent)' }}>
                        <div className='stage-player'>
                            <div className='ring'><Avatar player={player} size={150} /></div>
                            <div>
                                <div className='chip'>{ROLE_ICON[player.role]} {player.role}</div>
                                <div className='stage-name'>{player.name}</div>
                                <div className='muted'>{player.basePrice > 0 ? `Base price ${fmt(player.basePrice)}` : "No base price"}</div>
                            </div>
                        </div>
                        <div className='bid-box'>
                            <div className='bid-label'>{state.bids.length ? "Current bid" : "Opening price"}</div>
                            <div className='bid-amount'>{state.bids.length || state.currentBid > 0 ? fmt(state.currentBid) : "OPEN"}</div>
                            {!state.bids.length && state.currentBid === 0 && <div className='muted small'>First bid starts at {fmt(nextBid)}</div>}
                            <div className='leader'>{leader ? <><TeamLogo team={leader} size={26} /> {leader.name}</> : "Waiting for first bid"}</div>
                        </div>
                    </section>

                    <div className='paddles'>
                        {teams.map((t) => {
                            const isLeader = leader && leader._id === t._id
                            const full = t.squad.length >= t.maxPlayers
                            const poor = t.purse < nextBid
                            return (
                                <button key={t._id} className={isLeader ? 'paddle lead' : 'paddle'} style={{ '--c': t.color }}
                                    disabled={busy || isLeader || full || poor}
                                    onClick={() => act('bid', { teamId: t._id })}>
                                    <span className='paddle-head'><TeamLogo team={t} size={30} /><span className='paddle-name'>{t.name}</span></span>
                                    <span className='paddle-bid'>{isLeader ? "Highest bidder" : full ? "Squad full" : poor ? "Not enough purse" : `Bid ${fmt(nextBid)}`}</span>
                                    <span className='muted small'>{fmt(t.purse)} left · {t.squad.length}/{t.maxPlayers} players</span>
                                </button>
                            )
                        })}
                    </div>

                    <div className='actions'>
                        <button className='btn sold' disabled={busy || !leader} onClick={sold}>SOLD</button>
                        <button className='btn unsold' disabled={busy} onClick={() => act('unsold', null, `${player.name} is unsold`)}>UNSOLD</button>
                        <button className='btn ghost' disabled={busy || !state.bids.length} onClick={() => act('undo-bid')}>Undo bid</button>
                        <button className='btn ghost' disabled={busy} onClick={() => act('skip', null, "Player put back")}>Cancel</button>
                    </div>
                </div>

                <aside className='card side'>
                    <h3>Bid history</h3>
                    {state.bids.length === 0 ? <p className='muted small'>No bids yet</p> : [...state.bids].reverse().map((b, i) => (
                        <div className='bid-row' key={i} style={{ '--c': b.team.color }}>
                            <span className='bid-team'><TeamLogo team={b.team} size={22} />{b.team.name}</span>
                            <strong>{fmt(b.amount)}</strong>
                        </div>
                    ))}
                    <h3 className='mt'>Bid step</h3>
                    <div className='pick-row'>
                        <input type='number' min='1' value={inc} onChange={(e) => setinc(e.target.value)} />
                        <button className='btn ghost' disabled={busy || Number(inc) === state.increment}
                            onClick={() => act('settings', { increment: Number(inc) }, "Bid step updated", 'PUT')}>Save</button>
                    </div>
                </aside>
            </div>
            {sale && <SaleOverlay sale={sale} onclose={() => setsale(null)} />}
        </>
    )
}

// Big full-screen moment when a player is sold (great on a projector)
function SaleOverlay({ sale, onclose }) {
    return (
        <div className='sale' style={{ '--team': sale.team.color }} onClick={onclose}>
            <div className='sale-inner'>
                <div className='sale-word'>SOLD!</div>
                <div className='sale-ring'><Avatar player={sale.player} size={140} /></div>
                <div className='sale-name'>{sale.player.name}</div>
                <div className='sale-to'>goes to</div>
                <div className='sale-team'><TeamLogo team={sale.team} size={64} glass /><strong>{sale.team.name}</strong></div>
                <div className='sale-price'>{fmt(sale.price)}</div>
            </div>
        </div>
    )
}

export default Auctionroom
