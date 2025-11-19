import ChartAgent from '@/components/ChartAgent'
import Image from 'next/image'
import { BRAND_COLORS } from '@/lib/chart-config'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900">
      {/* Professional Header with Real Logos */}
      <header
        className="bg-gray-800 shadow-xl border-b-2"
        style={{ borderColor: BRAND_COLORS.fd.primary }}
      >
        <div className="container mx-auto px-3 sm:px-6 py-1 sm:py-3">
          <div className="flex items-center justify-between gap-1 sm:gap-2">
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* FD Media Logo */}
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div
                  className="relative w-10 h-10 sm:w-14 sm:h-14 rounded-lg overflow-hidden shadow-lg"
                  style={{ backgroundColor: BRAND_COLORS.fd.primary }}
                >
                  <Image
                    src="/logo-d.svg"
                    alt="FD Media Logo"
                    fill
                    className="object-contain p-2"
                    sizes="(max-width: 64px) 100vw, 64px"
                  />
                </div>
                <div>
                  <h1 className="text-base sm:text-xl font-bold text-white">FD Media</h1>
                  <p className="text-xs sm:text-xs text-gray-400">Financieel Dagblad</p>
                </div>
              </div>
              
              <div className="h-6 w-px bg-gray-700 hidden sm:block" />
              
              {/* BNR Logo */}
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div
                  className="relative w-10 h-10 sm:w-14 sm:h-14 rounded-lg overflow-hidden shadow-lg"
                  style={{ backgroundColor: BRAND_COLORS.bnr.primary }}
                >
                  <Image
                    src="/logo.png"
                    alt="BNR Nieuwsradio Logo"
                    fill
                    className="object-contain p-2"
                    sizes="(max-width: 64px) 100vw, 64px"
                  />
                </div>
                <div>
                  <h1 className="text-base sm:text-xl font-bold text-white">BNR</h1>
                  <p className="text-xs sm:text-xs text-gray-400">Nieuwsradio</p>
                </div>
              </div>
            </div>
            
            <div className="text-center sm:text-right">
              <h2 className="text-sm sm:text-base font-semibold text-white">Grafiek Agent MVP</h2>
              <p className="text-[0.65rem] sm:text-xs text-gray-400">Powered by AI</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <ChartAgent />
      </div>
    </div>
  )
}
