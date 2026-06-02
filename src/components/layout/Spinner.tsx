import { Ring2 } from 'ldrs/react'
import Loader from '../kokonutui/loader'

export default function Spinner() {
  return (
      <div className="flex flex-col items-center justify-center h-screen bg-background">
            <Loader/>
          </div>
  )
}
