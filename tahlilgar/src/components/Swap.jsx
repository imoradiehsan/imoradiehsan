// Switches between pages or tabs: the new one fades in at once. It never waits for the old one's exit animation,
// because an interrupted exit could leave the panel empty. Children need their own `key`.
export default function Swap({ children }) { return children }
