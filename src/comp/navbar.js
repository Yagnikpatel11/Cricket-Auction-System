import Icon from './icons'
import { THEMES } from '../constants'

const TABS = [["auction", "Auction"], ["players", "Players"], ["teams", "Teams"]]

function Navbar({ tab, settab, onlogout, theme, toggletheme }) {
    const current = THEMES.find((t) => t.id === theme) || THEMES[0]
    return (
        <aside className='sidebar'>
            <div className='side-brand'><span className='ball sm' /><span className='side-label'>Cricket<br />Auction</span></div>
            {TABS.map(([key, label]) => (
                <button key={key} className={tab === key ? 'nav-item active' : 'nav-item'} onClick={() => settab(key)}>
                    <Icon name={key} /><span>{label}</span>
                </button>
            ))}
            <div className='side-foot'>
                <button className='nav-item' onClick={toggletheme} title='Change theme'><span className='emoji'>{current.icon}</span><span>{current.label}</span></button>
                <button className='nav-item' onClick={onlogout}><Icon name='logout' /><span>Logout</span></button>
            </div>
        </aside>
    )
}

export default Navbar
