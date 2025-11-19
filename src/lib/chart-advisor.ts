export interface ChartRecommendation {
  type: 'bar' | 'line'
  reason: string
  confidence: number
}

export async function suggestChartType(data: any[], description: string): Promise<ChartRecommendation> {
  // Mock implementation - in real app this would analyze the data and description
  const values = data.map(item => item.value)
  const labels = data.map(item => item.name)
  
  // Simple heuristics for chart type selection
  let type: 'bar' | 'line' = 'bar'
  let reason = ''
  let confidence = 0.8

  // Check for time-based data
  const timeKeywords = ['maand', 'dag', 'week', 'jaar', 'uur', 'tijd', 'periode']
  const hasTimeKeywords = timeKeywords.some(keyword => 
    description.toLowerCase().includes(keyword) ||
    labels.some(label => label.toLowerCase().includes(keyword))
  )

  // Check for trend/progression keywords
  const trendKeywords = ['ontwikkeling', 'groei', 'trend', 'verloop', 'progressie', 'stijging', 'daling']
  const hasTrendKeywords = trendKeywords.some(keyword => 
    description.toLowerCase().includes(keyword)
  )

  // Check for comparison keywords
  const comparisonKeywords = ['vergelijk', 'verschil', 'tussen', 'versus', 'tegenover', 'per']
  const hasComparisonKeywords = comparisonKeywords.some(keyword => 
    description.toLowerCase().includes(keyword)
  )

  // Decision logic
  if (hasTimeKeywords || hasTrendKeywords) {
    type = 'line'
    reason = hasTimeKeywords 
      ? 'Tijd-gebaseerde data is beter geschikt voor een lijngrafiek om trends te tonen.'
      : 'De beschrijving suggereert een trend analyse, wat beter werkt met een lijngrafiek.'
    confidence = 0.9
  } else if (hasComparisonKeywords) {
    type = 'bar'
    reason = 'Vergelijkende data is duidelijker in een staafgrafiek.'
    confidence = 0.85
  } else if (values.length > 10) {
    type = 'line'
    reason = 'Bij veel data punten is een lijngrafiek overzichtelijker.'
    confidence = 0.7
  } else {
    type = 'bar'
    reason = 'Voor categorische vergelijkingen is een staafgrafiek meestal het duidelijkst.'
    confidence = 0.75
  }

  return {
    type,
    reason,
    confidence
  }
}
