import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { fmt, ROLE_ICON } from '../constants'
import Modal from './modal'
import Avatar from './avatar'
import Icon from './icons'
import TeamLogo from './teamlogo'
import ImageField from './imagefield'

const EMPTY = { name: "", color: "#c8f542", logo: "", totalPurse: 100000, maxPlayers: 15 }

function Teams({ notify }) {
    const [teams, setteams] = useState([])
    const [open, setopen] = useState(null)   // team whose squad is expanded
    const [form, setform] = useState(null)
    const [error, seterror] = useState("")

    const load = useCallback(() => { api('/teams').then(setteams).catch((e) => notify(e.message, 'error')) }, [notify])
    useEffect(() => { load() }, [load])

    const set = (k) => (e) => setform({ ...form, [k]: e.target.value })

    const save = async (e) => {
        e.preventDefault(); seterror("")
        const body = { name: form.name, color: form.color, logo: form.logo || "", totalPurse: Number(form.totalPurse), maxPlayers: Number(form.maxPlayers) }
        try {
            await api(form._id ? `/teams/${form._id}` : '/teams', { method: form._id ? 'PUT' : 'POST', body })
            notify(form._id ? "Team updated" : "Team added")
            setform(null); load()
        } catch (err) { seterror(err.message) }
    }

    const remove = async (t) => {
        if (!window.confirm(`Delete ${t.name}?`)) return
        try { await api(`/teams/${t._id}`, { method: 'DELETE' }); notify("Team deleted"); load() }
        catch (err) { notify(err.message, 'error') }
    }

    const release = async (p) => {
        if (!window.confirm(`Take ${p.name} back from the team? The money will be refunded.`)) return
        try { await api(`/auction/release/${p._id}`, { method: 'POST' }); notify(`${p.name} released`); load() }
        catch (err) { notify(err.message, 'error') }
    }

    // CSV: one clearly separated block per team (title row, header row, players, totals, blank rows)
    const exportCsv = async () => {
        const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`
        const row = (...cols) => cols.map(cell).join(",")
        const out = []
        let unsold = []
        try { unsold = await api('/players?status=unsold') } catch { /* export the squads anyway */ }

        teams.forEach((t) => {
            const spent = t.squad.reduce((sum, p) => sum + (p.soldPrice || 0), 0)
            out.push(row(`TEAM: ${t.name}`, `${t.squad.length}/${t.maxPlayers} players`, "", "", ""))
            out.push(row("No.", "Player", "Role", "Base price", "Sold price"))
            if (t.squad.length === 0) out.push(row("", "(no players bought)", "", "", ""))
            t.squad.forEach((p, i) => out.push(row(i + 1, p.name, p.role, p.basePrice || "", p.soldPrice)))
            out.push(row("", "TOTAL SPENT", "", "", spent))
            out.push(row("", "PURSE LEFT", "", "", t.purse))
            out.push("", "")   // two blank rows before the next team
        })

        if (unsold.length) {
            out.push(row("UNSOLD PLAYERS", `${unsold.length} players`, "", "", ""))
            out.push(row("No.", "Player", "Role", "Base price", ""))
            unsold.forEach((p, i) => out.push(row(i + 1, p.name, p.role, p.basePrice || "", "")))
        }

        // BOM so Excel shows symbols/names correctly
        const csv = "\uFEFF" + out.join("\r\n")
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
        a.download = 'squads.csv'
        a.click()
        URL.revokeObjectURL(a.href)
    }

    return (
        <>
            <div className='page-head'>
                <div><div className='kicker'>Franchises</div><h1>Teams</h1><p className='muted'>Purse and squad of every team</p></div>
                <div className='head-actions'>
                    <button className='btn ghost' onClick={exportCsv}><Icon name='download' size={18} /> Export</button>
                    <button className='btn primary' onClick={() => { seterror(""); setform(EMPTY) }}><Icon name='plus' size={18} /> Add team</button>
                </div>
            </div>

            {teams.length === 0 && <div className='card empty'>No teams yet. Add your first team!</div>}

            <div className='team-grid'>
                {teams.map((t) => {
                    const spent = t.totalPurse - t.purse
                    return (
                        <div className='card team-card' key={t._id} style={{ '--c': t.color }}>
                            <div className='team-top'>
                                <div className='team-badge'><TeamLogo team={t} size={46} glass /></div>
                                <div className='grow'><h3>{t.name}</h3><span className='squad-count'>{t.squad.length} / {t.maxPlayers} players</span></div>
                            </div>
                            <div className='team-body'>
                                <div className='muted small'>Purse left</div>
                                <div className='purse'>{fmt(t.purse)}</div>
                                <div className='bar'><div style={{ width: `${t.totalPurse ? (spent / t.totalPurse) * 100 : 0}%` }} /></div>
                                <div className='muted small'>{fmt(spent)} spent of {fmt(t.totalPurse)}</div>

                                <div className='team-actions'>
                                    <button className='btn small ghost' onClick={() => setopen(open === t._id ? null : t._id)}>{open === t._id ? "Hide squad" : "View squad"}</button>
                                    <button className='btn small ghost' onClick={() => { seterror(""); setform(t) }}>Edit</button>
                                    <button className='btn small danger' onClick={() => remove(t)}>Delete</button>
                                </div>

                                {open === t._id && (
                                    <div className='squad'>
                                        {t.squad.length === 0 ? <p className='muted small'>No players bought yet</p> : t.squad.map((p) => (
                                            <div className='squad-row' key={p._id}>
                                                <Avatar player={p} size={34} />
                                                <div className='grow'><div className='name'>{p.name}</div><div className='muted small'>{ROLE_ICON[p.role]} {p.role}</div></div>
                                                <strong>{fmt(p.soldPrice)}</strong>
                                                <button className='btn small ghost' onClick={() => release(p)}>Release</button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {form && (
                <Modal title={form._id ? "Edit team" : "Add team"} onclose={() => setform(null)}>
                    <form onSubmit={save}>
                        {error && <div className='alert'>{error}</div>}
                        <div className='grid'>
                            <label>Team name<input value={form.name} onChange={set('name')} required /></label>
                            <label>Team color<input type='color' value={form.color} onChange={set('color')} /></label>
                            <label>Total purse<input type='number' min='0' value={form.totalPurse} onChange={set('totalPurse')} required /></label>
                            <label>Max players<input type='number' min='1' value={form.maxPlayers} onChange={set('maxPlayers')} required /></label>
                            <ImageField label='Team logo (optional)' value={form.logo || ""} keepAlpha
                                onchange={(v) => setform({ ...form, logo: v })} onerror={seterror}
                                preview={<TeamLogo team={{ name: form.name || '?', color: form.color, logo: form.logo }} size={64} />} />
                        </div>
                        <div className='modal-actions'>
                            <button type='button' className='btn ghost' onClick={() => setform(null)}>Cancel</button>
                            <button className='btn primary'>{form._id ? "Save changes" : "Add team"}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    )
}

export default Teams
