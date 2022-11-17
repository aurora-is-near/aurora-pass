import { ReactNode } from "react"
import useEventsManager from "../hooks/useEventsManager"

const Layout = ({ children }: { children: ReactNode }) => {
  useEventsManager()

  return <>{children}</>
}

export default Layout
