'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { Upload, Download, Trash2, Image as ImageIcon, BarChart3, LineChart as LineChartIcon, X, HelpCircle, FileText, Share2, Lightbulb, MessageCircle, TrendingUp, Sparkles } from 'lucide-react'
import { toPng, toSvg } from 'html-to-image'
import { useTheme } from '@/contexts/theme-context'

interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  chart?: any
  error?: string
  refused?: boolean
  timestamp: Date
  insights?: any
  summary?: any
}

interface ChartData {
  labels: string[]
  values: number[]
  type: 'bar' | 'line'
  colors: string[]
  brand: any
  title: string
}

export default function ChartAgent() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [newChartId, setNewChartId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { brand, colors, setBrand } = useTheme()
  const [hoveredButton, setHoveredButton] = useState<string | null>(null)

  const getButtonHoverStyle = (buttonId: string) => {
    if (hoveredButton === buttonId) {
      return {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        color: brand === 'fd' ? 'white' : '#000'
      }
    }
    return {}
  }

  // Test prompts for one-click functionality
  const testPrompts = [
    {
      id: 'ov-checkins',
      title: 'OV Check-ins',
      description: 'Aantal checkins per dag bij het OV',
      prompt: 'Geef me een grafiek met het aantal checkins per dag bij het OV: Maandag = 4,1, Dinsdag = 4,2, Woensdag = 4,4, Donderdag = 4,7, Vrijdag = 4,2, Zaterdag = 2,3, Zondag = 1,7. De getallen zijn in miljoenen check-ins.',
      type: 'bar'
    },
    {
      id: 'studieschuld',
      title: 'Studieschuld',
      description: 'Studenten schuld ontwikkeling',
      prompt: 'Ik wil een grafiek die aangeeft hoeveel miljard studieschuld studenten hebben in de laatste jaren. De waarden zijn: 2020 = 25, 2021 = 26, 2022 = 26,5, 2023 = 27,3, 2024 = 27,9, en 2025 = 29.',
      type: 'line'
    },
    {
      id: 'energieprijzen',
      title: 'Energieprijzen',
      description: 'Ontwikkeling gas en elektriciteit prijzen',
      prompt: 'Maak een lijngrafiek van de energieprijzen per maand: Januari = 2,50, Februari = 2,80, Maart = 2,60, April = 2,40, Mei = 2,30, Juni = 2,20. Prijs per kWh in euro.',
      type: 'line'
    },
    {
      id: 'bezoekersaantallen',
      title: 'Bezoekersaantallen',
      description: 'Website bezoekers per weekdag',
      prompt: 'Geef me een staafgrafiek met website bezoekers: Maandag = 1200, Dinsdag = 1400, Woensdag = 1600, Donderdag = 1800, Vrijdag = 2200, Zaterdag = 800, Zondag = 600.',
      type: 'bar'
    },
    {
      id: 'omzetgroei',
      title: 'Omzetgroei',
      description: 'Kwartaalomzet in duizenden euro',
      prompt: 'Ik wil een staafgrafiek van de omzet per kwartaal: Q1 2023 = 450, Q2 2023 = 520, Q3 2023 = 480, Q4 2023 = 610, Q1 2024 = 580, Q2 2024 = 650. Bedragen in duizend euro.',
      type: 'bar'
    },
    {
      id: 'temperatuur',
      title: 'Temperatuur',
      description: 'Gemiddelde temperatuur per maand',
      prompt: 'Maak een lijngrafiek van de gemiddelde temperatuur: Januari = 4, Februari = 5, Maart = 9, April = 12, Mei = 16, Juni = 19, Juli = 21, Augustus = 21, September = 17, Oktober = 13, November = 8, December = 5. Graden Celsius.',
      type: 'line'
    }
  ]

  // Load chat history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('chart-agent-history')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setMessages(parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })))
      } catch (error) {
        console.error('Error loading chat history:', error)
      }
    }

    // Check if user has seen welcome overlay
    const hasSeenWelcome = localStorage.getItem('chart-agent-welcome-seen')
    if (!hasSeenWelcome) {
      setShowWelcome(true)
    }
  }, [])

  // Save chat history to localStorage whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chart-agent-history', JSON.stringify(messages))
    }
  }, [messages])

  // Scroll to bottom and highlight new chart when message is added
  useEffect(() => {
    if (newChartId) {
      const timer = setTimeout(() => {
        const element = document.getElementById(`chart-${newChartId}`)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 100)
      
      // Remove highlight after 3 seconds
      const highlightTimer = setTimeout(() => {
        setNewChartId(null)
      }, 3000)
      
      return () => {
        clearTimeout(timer)
        clearTimeout(highlightTimer)
      }
    }
  }, [newChartId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() && !file) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: input || `Uploaded file: ${file?.name}`,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setLoading(true)

    try {
      const formData = new FormData()
      if (input) formData.append('text', input)
      if (file) formData.append('file', file)
      formData.append('brand', brand)

      const response = await fetch('/api/chart', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: result.error || 'Here is your chart:',
        chart: result.data || null,
        error: result.error || null,
        refused: result.refused || false,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
      
      // Trigger scroll and highlight if chart was generated
      if (result.data && !result.error) {
        setNewChartId(assistantMessage.id)
      }

    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        error: 'Network error',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
      setInput('')
      setFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const clearHistory = () => {
    setMessages([])
    localStorage.removeItem('chart-agent-history')
  }

  const downloadChart = (chartData: ChartData) => {
    const dataStr = JSON.stringify(chartData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `chart-${Date.now()}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const dismissWelcome = () => {
    setShowWelcome(false)
    localStorage.setItem('chart-agent-welcome-seen', 'true')
  }

  const downloadChartAsImage = async (chartData: ChartData, format: 'png' | 'svg', messageId: string) => {
    const chartElement = document.getElementById(`chart-${messageId}`)
    if (!chartElement) {
      console.error('Chart element not found:', `chart-${messageId}`)
      return
    }

    try {
      // Wait a moment for the chart to fully render
      await new Promise(resolve => setTimeout(resolve, 100))
      
      let dataUrl: string
      if (format === 'png') {
        dataUrl = await toPng(chartElement, { 
          backgroundColor: chartData.brand.background,
          quality: 0.95,
          pixelRatio: 2
        })
      } else {
        dataUrl = await toSvg(chartElement, {
          backgroundColor: chartData.brand.background
        })
      }

      // Create download with proper filename including chart type
      const chartTypeText = chartData.type === 'bar' ? 'staafgrafiek' : 'lijngrafiek'
      const filename = `${chartTypeText}-${chartData.title}-${Date.now()}.${format}`
      
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = filename
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log(`Chart downloaded as ${format}:`, filename)
    } catch (error) {
      console.error('Error downloading chart:', error)
    }
  }


  const renderChart = (chartData: ChartData) => {
    const data = chartData.labels.map((label, index) => ({
      name: label,
      value: chartData.values[index]
    }))

    const commonProps = {
      data,
      margin: { top: 16, right: 20, left: 10, bottom: 5 }
    }

    if (chartData.type === 'line') {
      return (
        <LineChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="value" stroke={chartData.colors[0]} strokeWidth={2} />
        </LineChart>
      )
    }

    return (
      <BarChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="value" fill={chartData.colors[0]} />
      </BarChart>
    )
  }

  // Welcome Overlay Component
  const WelcomeOverlay = () => {
    if (!showWelcome) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
        <div className="bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="relative p-8 pb-6 border-b border-gray-700">
            <button
              onClick={dismissWelcome}
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-700 transition-colors text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Image
                  src="/logo-d.svg"
                  alt="FD Media Logo"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  Welkom bij FD Media Grafiek Agent
                </h2>
                <p className="text-gray-300 text-lg">
                  Uw AI-aangedreven grafiek generator
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-8">
            {/* Quick Start */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-400 rounded-full flex items-center justify-center"></div>
                <h3 className="text-xl font-semibold text-white">Snel Starten</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="w-5 h-5 text-blue-400" />
                    <span className="font-medium text-white">Tekst Input</span>
                  </div>
                  <p className="text-sm text-gray-300">
                    Beschrijf uw grafiek in natuurlijke taal, bijvoorbeeld: "Maak een staafgrafiek met omzet per kwartaal"
                  </p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Upload className="w-5 h-5 text-green-400" />
                    <span className="font-medium text-white">Excel Upload</span>
                  </div>
                  <p className="text-sm text-gray-300">
                    Upload .xlsx/.xls bestanden met labels in rij 1 en data in rij 2
                  </p>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-400 rounded-full flex items-center justify-center"></div>
                <h3 className="text-xl font-semibold text-white">Wat Kunt U Doen?</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-white font-medium">Staaf- en lijngrafieken maken</p>
                    <p className="text-sm text-gray-400">Professionele grafieken in FD Media of BNR kleuren</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-white font-medium">Thema's wisselen</p>
                    <p className="text-sm text-gray-400">Kies tussen FD blauw of BNR geel thema</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-white font-medium">Exporteren</p>
                    <p className="text-sm text-gray-400">Download als PNG, SVG of JSON data</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-white font-medium">Sessie opslaan</p>
                    <p className="text-sm text-gray-400">Uw grafieken worden automatisch opgeslagen</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Test Prompts */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-400 rounded-full flex items-center justify-center"></div>
                <h3 className="text-xl font-semibold text-white">Probeer Voorbeelden</h3>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-300 mb-3">
                  Klik op de voorbeeld prompts in de linkerzijde om snel te beginnen:
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                    <p className="text-sm text-white"><strong>OV Check-ins</strong> - Openbaar vervoer data</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                    <p className="text-sm text-white"><strong>Studieschuld</strong> - Studenten schuld ontwikkeling</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-blue-900 bg-opacity-30 border border-blue-700 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-blue-400 rounded-full mt-0.5 flex-shrink-0"></div>
                <div>
                  <p className="text-blue-300 font-medium mb-1">Pro Tip</p>
                  <p className="text-sm text-blue-200">
                    De AI accepteert alleen grafiek-gerelateerde verzoeken. Wees specifiek over data, tijdsperiodes, en grafiek type voor de beste resultaten.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-8 pt-6 border-t border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-300">AI Actief</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Share2 className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-300">Klaar voor gebruik</span>
                </div>
              </div>
              <Button
                onClick={dismissWelcome}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 font-medium transition-colors"
              >
                Begin Nu
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <WelcomeOverlay />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        {/* Input Section */}
        <div className="space-y-6">
          <Card className="border-2 shadow-xl bg-gray-800" style={{ borderColor: colors.primary }}>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-3">
                  <div 
                    className="p-2 rounded-lg shadow-lg"
                    style={{ backgroundColor: colors.primary }}
                  >
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-white">
                      Grafiek Generator
                    </CardTitle>
                    <p className="text-sm text-gray-300">
                      Professionele Grafieken
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 flex-wrap gap-2">
                  <Badge 
                    variant="outline" 
                    className="px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold flex-shrink-0"
                    style={{ 
                      borderColor: colors.primary, 
                      color: colors.primary,
                      backgroundColor: brand === 'bnr' ? '#fff5cc' : '#e6f3f3'
                    }}
                  >
                    {brand === 'fd' ? 'FD Media' : 'BNR Nieuwsradio'}
                  </Badge>
                  <Select value={brand} onValueChange={(value: 'fd' | 'bnr') => setBrand(value)}>
                    <SelectTrigger className="w-28 sm:w-40 border-2 bg-gray-700 text-white border-gray-600 text-xs sm:text-sm" style={{ borderColor: colors.primary }}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      <SelectItem value="fd">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#379596' }} />
                          <span className="text-white">FD Kleuren</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="bnr">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#ffd200' }} />
                          <span className="text-white">BNR Kleuren</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={clearHistory}
                    className="hover:bg-red-600 hover:border-red-400 hover:text-white bg-gray-700 border-gray-600 text-white"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs defaultValue="text" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-gray-700" style={{ backgroundColor: colors.background }}>
                  <TabsTrigger 
                    value="text" 
                    className="flex items-center space-x-2 text-white data-[state=active]:bg-blue-600 data-[state=inactive]:bg-gray-600 hover:bg-gray-500 transition-colors group relative"
                    style={{ 
                      backgroundColor: brand === 'fd' ? '#379596' : '#ffd200',
                      color: brand === 'fd' ? 'white' : '#000'
                    }}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Tekst Input</span>
                    <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      Beschrijf uw grafiek in natuurlijke taal
                    </div>
                  </TabsTrigger>
                  <TabsTrigger 
                    value="file" 
                    className="flex items-center space-x-2 text-white data-[state=active]:bg-blue-600 data-[state=inactive]:bg-gray-600 hover:bg-gray-500 transition-colors group relative"
                    style={{ 
                      backgroundColor: brand === 'fd' ? '#379596' : '#ffd200',
                      color: brand === 'fd' ? 'white' : '#000'
                    }}
                  >
                    <Upload className="w-4 h-4" />
                    <span>Excel Bestand</span>
                    <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      Upload .xlsx/.xls met data in rij 1-2
                    </div>
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="text" className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <label className="text-sm font-medium text-gray-300">
                        Beschrijf uw grafiek of plak uw data:
                      </label>
                      <div className="group relative">
                        <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
                        <div className="absolute left-6 top-0 bg-gray-900 text-white text-xs rounded px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none w-64 z-10">
                          <p className="font-semibold mb-1">Voorbeelden:</p>
                          <p>• "Maak een staafgrafiek met omzet: Q1=100, Q2=150"</p>
                          <p>• "Ik wil een lijngrafiek van temperaturen: Jan=5, Feb=7"</p>
                          <p>• Wees specifiek over data en grafiek type</p>
                        </div>
                      </div>
                    </div>
                    <Textarea
                      placeholder="Voer uw data in of beschrijf de grafiek die u wilt maken..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      rows={4}
                      className="border-2 focus:border-opacity-100 transition-colors bg-gray-700 text-white border-gray-600 placeholder-gray-400"
                      style={{ borderColor: colors.primary }}
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="file" className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <label className="text-sm font-medium text-white">
                        Upload Excel Bestand
                      </label>
                      <div className="group relative">
                        <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
                        <div className="absolute left-6 top-0 bg-gray-900 text-white text-xs rounded px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none w-64 z-10">
                          <p className="font-semibold mb-1">Excel Formaat:</p>
                          <p>• Rij 1: Labels (bijv. Maandag, Dinsdag)</p>
                          <p>• Rij 2: Waarden (bijv. 100, 150)</p>
                          <p>• Ondersteund: .xlsx, .xls bestanden</p>
                        </div>
                      </div>
                    </div>
                    <div className="border-2 border-dashed rounded-lg p-8 text-center bg-blue-900 bg-opacity-20 hover:bg-blue-900 hover:bg-opacity-30 transition-colors" style={{ borderColor: colors.primary }}>
                      <Upload className="w-12 h-12 mx-auto mb-4 opacity-75" style={{ color: colors.primary }} />
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-white">
                          Upload Excel Bestand
                        </p>
                        <p className="text-xs text-gray-300">
                          .xlsx of .xls bestanden met labels in rij 1 en waarden in rij 2
                        </p>
                      </div>
                      <Input
                        type="file"
                        ref={fileInputRef}
                        accept=".xlsx,.xls"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="hidden"
                        id="file-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white border-blue-500 hover:border-blue-400 transition-colors"
                        style={{ borderColor: colors.primary }}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Kies Bestand
                      </Button>
                      {file && (
                        <div className="mt-4">
                          <Badge variant="secondary" className="text-xs bg-blue-600 text-white">
                            {file.name}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <Separator className="bg-gray-700" />

              <Button 
                onClick={handleSubmit} 
                disabled={loading || (!input.trim() && !file)}
                className="w-full py-3 text-base sm:text-lg font-semibold transition-all hover:opacity-90 shadow-lg text-xs sm:text-sm px-2 sm:px-4"
                style={{ 
                  backgroundColor: colors.primary, 
                  color: brand === 'fd' ? 'white' : '#000'
                }}
              >
                {loading ? <Spinner className="w-4 h-4 sm:w-5 sm:h-5 mr-2" /> : null}
                {loading ? 'Grafiek Maken...' : 'Maak Grafiek'}
              </Button>
            </CardContent>
          </Card>

          {/* Test Prompts Card */}
          <Card className="shadow-md bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-white">
                Voorbeeld Prompts
              </CardTitle>
              <p className="text-sm text-gray-400">
                Klik op een voorbeeld om direct te testen
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {testPrompts.map((prompt) => (
                <Button
                  key={prompt.id}
                  variant="outline"
                  onClick={() => setInput(prompt.prompt)}
                  className="w-full justify-start text-left h-auto p-4 bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                  style={{ borderColor: colors.primary }}
                >
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: colors.primary }}
                    >
                      {prompt.type === 'bar' ? '▄' : '╱'}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-white">{prompt.title}</p>
                      <p className="text-xs text-gray-400">{prompt.description}</p>
                    </div>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          <Card className="shadow-xl bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white">
                Resultaten
              </CardTitle>
              <p className="text-sm text-gray-300">
                {messages.length === 0 
                  ? "Uw grafieken verschijnen hier"
                  : `${messages.length} ${messages.length === 1 ? 'resultaat' : 'resultaten'}`
                }
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 max-h-[600px] sm:max-h-[800px] overflow-y-auto pr-2">
                {messages.length === 0 ? (
                  <div className="text-center py-12 opacity-60">
                    <BarChart3 className="w-16 h-16 mx-auto mb-4" style={{ color: colors.primary }} />
                    <p className="text-sm text-gray-300">
                      Nog geen grafieken gemaakt. Begin met het invoeren van data of upload een Excel-bestand.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <Card 
                      key={message.id} 
                      className={`shadow-md transition-all hover:shadow-lg ${
                        message.type === 'user' ? 'bg-gradient-to-r from-gray-700 to-gray-600' : 'bg-gray-800'
                      } border-gray-600`}
                      style={{ 
                        borderLeft: `4px solid ${colors.primary}`,
                        borderColor: colors.primary 
                      }}
                    >
                      <CardContent className="pt-4 sm:pt-6">
                        <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
                          <div className="flex items-center space-x-2 min-w-0 flex-1">
                            <div 
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                              style={{ backgroundColor: colors.primary }}
                            >
                              {message.type === 'user' ? 'J' : 'A'}
                            </div>
                            <div>
                              <p className={`text-sm font-semibold ${message.type === 'user' ? 'text-gray-100' : 'text-white'}`}>
                                {message.type === 'user' ? 'Jij' : 'AI Assistent'}
                              </p>
                              <p className="text-xs text-gray-300">
                                {message.timestamp.toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                          {message.chart && (
                            <Badge 
                              variant="outline" 
                              className="text-xs flex-shrink-0"
                              style={{ 
                                borderColor: colors.primary, 
                                color: colors.primary,
                                backgroundColor: brand === 'bnr' ? '#fff5cc' : '#e6f3f3'
                              }}
                            >
                              {message.chart.type === 'bar' ? (
                                <div className="flex items-center space-x-1">
                                  <BarChart3 className="w-4 h-4" />
                                  <span>Staafgrafiek</span>
                                </div>
                              ) : (
                                <div className="flex items-center space-x-1">
                                  <LineChartIcon className="w-4 h-4" />
                                  <span>Lijngrafiek</span>
                                </div>
                              )}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="mb-4">
                          <p className="text-sm leading-relaxed text-gray-200">
                            {message.content}
                          </p>
                        </div>
                        
                        {message.chart && (
                          <div className="space-y-6">
                            <div 
                              id={`chart-${message.id}`}
                              className={`p-6 rounded-xl shadow-inner transition-all hover:shadow-md ${
                                newChartId === message.id 
                                  ? 'ring-4 ring-blue-400 ring-opacity-75 animate-pulse shadow-blue-500 shadow-lg' 
                                  : ''
                              }`}
                              style={{ 
                                backgroundColor: message.chart.brand.background,
                                border: `2px solid ${message.chart.brand.primary}20`
                              }}
                            >
                              <div className="mb-4">
                                <h3 
                                  className="text-lg sm:text-xl font-bold mb-2"
                                  style={{ color: message.chart.brand.content }}
                                >
                                  {message.chart.title}
                                </h3>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm opacity-75" style={{ color: message.chart.brand.content }}>
                                  <span className="w-1/2 sm:w-auto">Data Punten: {message.chart.labels.length}</span>
                                  <span className="w-1/2 sm:w-auto">Type: {message.chart.type}</span>
                                  <span className="w-full sm:w-auto">Thema: {brand === 'fd' ? 'FD Media' : 'BNR Nieuwsradio'}</span>
                                </div>
                              </div>
                              <div className="bg-white rounded-lg p-2 sm:p-4 shadow-sm">
                                <div className="h-[200px] sm:h-[240px] lg:h-[320px] w-full">
                                  <ResponsiveContainer width="100%" height="100%">
                                    {renderChart(message.chart)}
                                  </ResponsiveContainer>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex flex-wrap gap-1 sm:gap-2 lg:gap-3">
                              <Button
                                variant="outline"
                                onClick={() => downloadChartAsImage(message.chart, 'png', message.id)}
                                className="flex items-center space-x-2 px-2 py-2 sm:px-3 lg:px-4 bg-gray-700 border-gray-600 text-white text-xs sm:text-sm min-h-[44px] touch-manipulation transition-colors"
                                style={getButtonHoverStyle(`png-${message.id}`)}
                                onMouseEnter={() => setHoveredButton(`png-${message.id}`)}
                                onMouseLeave={() => setHoveredButton(null)}
                              >
                                <ImageIcon className="w-4 h-4" />
                                <span className="hidden sm:inline">Download PNG</span>
                                <span className="sm:hidden">PNG</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => downloadChartAsImage(message.chart, 'svg', message.id)}
                                className="flex items-center space-x-2 px-2 py-2 sm:px-3 lg:px-4 bg-gray-700 border-gray-600 text-white text-xs sm:text-sm min-h-[44px] touch-manipulation transition-colors"
                                style={getButtonHoverStyle(`svg-${message.id}`)}
                                onMouseEnter={() => setHoveredButton(`svg-${message.id}`)}
                                onMouseLeave={() => setHoveredButton(null)}
                              >
                                <ImageIcon className="w-4 h-4" />
                                <span className="hidden sm:inline">Download SVG</span>
                                <span className="sm:hidden">SVG</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => downloadChart(message.chart)}
                                className="flex items-center space-x-2 px-2 py-2 sm:px-3 lg:px-4 hover:bg-gray-600 hover:border-gray-500 hover:text-white bg-gray-700 border-gray-600 text-white text-xs sm:text-sm min-h-[44px] touch-manipulation"
                              >
                                <Download className="w-4 h-4" />
                                <span className="hidden sm:inline">Download Data</span>
                                <span className="sm:hidden">Data</span>
                              </Button>
                            </div>
                          </div>
                        )}
                        
                        {message.refused && (
                          <div className="p-4 rounded-lg border-2" style={{ 
                            backgroundColor: '#92400e20',
                            borderColor: '#f59e0b',
                            color: '#fbbf24'
                          }}>
                            <div className="flex items-start space-x-2">
                              <div className="w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <span className="text-white text-xs">!</span>
                              </div>
                              <div>
                                <p className="text-sm font-semibold mb-1 text-yellow-400">
                                  Verzoek Geweigerd
                                </p>
                                <p className="text-xs text-yellow-200">
                                  Dit verzoek werd geweigerd omdat het niet gerelateerd is aan het maken van grafieken. Ik kan alleen helpen met grafiek generatie en data visualisatie taken.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {message.error && !message.refused && (
                          <div className="p-4 rounded-lg border-2 bg-red-900 border-red-700 text-red-200">
                            <p className="text-sm">
                              ⚠️ Fout: {message.error}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
