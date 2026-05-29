import { Ring2 } from 'ldrs/react'

export default function Spinner() {
  return (
      <div className="flex flex-col items-center justify-center h-screen bg-background">
            <Ring2
              size="40"
              stroke="4"
              strokeLength="0.25"
              bgOpacity="0.1"
              speed="0.8"
                   color="var(--foreground)"
            />
          </div>
  )
}
