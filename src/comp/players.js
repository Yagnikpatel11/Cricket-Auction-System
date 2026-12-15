import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { ROLES, ROLE_ICON, fmt, fmtBase } from '../constants'
import Modal from './modal'
import Avatar from './avatar'
import Icon from './icons'
import TeamLogo from './teamlogo'
import ImageField from './imagefield'

const EMPTY = { name: "", role: ROLES[0], basePrice: "", photo: "" }
const STATUSES = [["", "All"], ["pending", "Waiting"], ["sold", "Sold"], ["unsold", "Unsold"]]

function Players({ notify }) {
    const [players, setplayers] = useState([])
    const [loading, setloading] = useState(true)
    const [search, setsearch] = useState("")
    const [role, setrole] = useState("")
    const [status, setstatus] = useState("")
    const [form, setform] = useState(null)   // null = closed
    const [error, seterror] = useState("")

    const load = useCallback(() => {
        api('/players').then(setplayers).catch((e) => notify(e.message, 'error')).finally(() => setloading(false))
    }, [notify])
    useEffect(() => { load() }, [load])

    const shown = players.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (!role || p.role === role) && (!status || p.status === status))

    const set = (k) => (e) => setform({ ...form, [k]: e.target.value })

    const save = async (e) => {
        e.preventDefault(); seterror("")
        const body = { name: form.name, role: form.role, basePrice: form.basePrice === "" ? 0 : Number(form.basePrice), photo: form.photo }
        try {
            await api(form._id ? `/players/${form._id}` : '/players', { method: form._id ? 'PUT' : 'POST', body })
            notify(form._id ? "Player updated" : "Player added")
            setform(null); load()
        } catch (err) { seterror(err.message) }
    }

    const retry = async (p) => {
        try { await api(`/auction/requeue/${p._id}`, { method: 'POST' }); notify(`${p.name} is back in the waiting list`); load() }
        catch (err) { notify(err.message, 'error') }
    }

    const remove = async (p) => {
        if (!window.confirm(`Delete ${p.name}?`)) return
        try { await api(`/players/${p._id}`, { method: 'DELETE' }); notify("Player deleted"); load() }
        catch (err) { notify(err.message, 'error') }
    }

    return (
        <>
            <div className='page-head'>
                <div><div className='kicker'>Registration</div><h1>Players</h1><p className='muted'>{players.length} player{players.length === 1 ? "" : "s"} in the auction pool</p></div>
                <button className='btn primary' onClick={() => { seterror(""); setform(EMPTY) }}><Icon name='plus' size={18} /> Add player</button>
            </div>

            <div className='toolbar'>
                <div className='search-box'><Icon name='search' size={18} /><input placeholder='Search player...' value={search} onChange={(e) => setsearch(e.target.value)} /></div>
                <select value={role} onChange={(e) => setrole(e.target.value)}>
                    <option value="">All roles</option>
                    {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
                <div className='segmented'>
                    {STATUSES.map(([v, label]) => <button key={v} className={status === v ? 'on' : ''} onClick={() => setstatus(v)}>{label}</button>)}
                </div>
            </div>

            {shown.length === 0 ? (
                <div className='card empty'>{loading ? "Loading..." : players.length ? "No matching players" : "No players yet. Add your first player!"}</div>
            ) : (
                <div className='player-grid'>
                    {shown.map((p) => (
                        <div className='card pcard' key={p._id}>
                            <div className='pcard-top'>
                                <Avatar player={p} size={58} />
                                <div><div className='name'>{p.name}</div><div className='muted small'>{ROLE_ICON[p.role]} {p.role}</div></div>
                            </div>
                            <div className='pcard-mid'>
                                <div><div className='muted small'>Base price</div><div className='price'>{fmtBase(p.basePrice)}</div></div>
                                <span className={`badge ${p.status}`}>{p.status === 'pending' ? 'waiting' : p.status}</span>
                            </div>
                            {p.soldTo && (
                                <div className='soldline' style={{ '--c': p.soldTo.color }}>
                                    <span><TeamLogo team={p.soldTo} size={22} /> {p.soldTo.name}</span>
                                    <strong>{fmt(p.soldPrice)}</strong>
                                </div>
                            )}
                            <div className='pcard-actions'>
                                {p.status === 'unsold' && <button className='btn small primary' onClick={() => retry(p)}>↻ Retry</button>}
                                <button className='btn small ghost' onClick={() => { seterror(""); setform({ ...p, basePrice: p.basePrice || "" }) }}>Edit</button>
                                <button className='btn small danger' onClick={() => remove(p)}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {form && (
                <Modal title={form._id ? "Edit player" : "Add player"} onclose={() => setform(null)}>
                    <form onSubmit={save}>
                        {error && <div className='alert'>{error}</div>}
                        <div className='grid'>
                            <label>Name<input value={form.name} onChange={set('name')} required /></label>
                            <label>Role<select value={form.role} onChange={set('role')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
                            <label>Base price (optional)<input type='number' min='0' value={form.basePrice} onChange={set('basePrice')} placeholder='Leave empty = no base price' /></label>
                            <ImageField label='Photo (optional)' value={form.photo} crop
                                onchange={(v) => setform({ ...form, photo: v })} onerror={seterror}
                                preview={<Avatar player={{ name: form.name || '?', photo: form.photo }} size={64} />} />
                        </div>
                        <div className='modal-actions'>
                            <button type='button' className='btn ghost' onClick={() => setform(null)}>Cancel</button>
                            <button className='btn primary'>{form._id ? "Save changes" : "Add player"}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    )
}

export default Players
