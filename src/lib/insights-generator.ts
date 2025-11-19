export interface ChartInsight {
  title: string
  description: string
}

export interface InsightsResponse {
  insights: ChartInsight[]
}

export async function generateInsights(data: any[], chartType: string, title: string): Promise<InsightsResponse> {
  // Mock implementation - in real app this would call an AI service
  const values = data.map(item => item.value)
  const total = values.reduce((sum, val) => sum + val, 0)
  const average = total / values.length
  const max = Math.max(...values)
  const min = Math.min(...values)
  const maxItem = data.find(item => item.value === max)
  const minItem = data.find(item => item.value === min)

  // Calculate trend for line charts
  let trend = ''
  if (chartType === 'line' && values.length > 1) {
    const firstHalf = values.slice(0, Math.floor(values.length / 2))
    const secondHalf = values.slice(Math.floor(values.length / 2))
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length
    
    if (secondAvg > firstAvg * 1.1) {
      trend = 'stijgende'
    } else if (secondAvg < firstAvg * 0.9) {
      trend = 'dalende'
    } else {
      trend = 'stabiele'
    }
  }

  const insights: ChartInsight[] = [
    {
      title: 'Hoogste Waarde',
      description: `De piek waarde is ${max} bereikt bij ${maxItem?.name}, wat ${(max / average * 100 - 100).toFixed(1)}% hoger is dan het gemiddelde.`
    },
    {
      title: 'Laagste Waarde',
      description: `Het dieptepunt is ${min} bij ${minItem?.name}, ${(min / average * 100 - 100).toFixed(1)}% lager dan het gemiddelde.`
    }
  ]

  if (trend) {
    insights.push({
      title: 'Trend Analyse',
      description: `De data toont een ${trend} trend over de periode.`
    })
  }

  // Add variance insight
  const variance = values.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)
  const coefficient = (stdDev / average) * 100

  insights.push({
    title: 'Variabiliteit',
    description: `De data heeft een ${coefficient < 20 ? 'lage' : coefficient < 50 ? 'gematigde' : 'hoge'} variabiliteit met een standaarddeviatie van ${stdDev.toFixed(1)}.`
  })

  return { insights }
}
