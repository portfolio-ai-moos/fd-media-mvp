export interface DataSummary {
  summary: string
  keyPoints: string[]
}

export async function summarizeData(data: any[], chartType: string, title: string): Promise<DataSummary> {
  // Mock implementation - in real app this would call an AI service
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const average = total / data.length
  const max = Math.max(...data.map(item => item.value))
  const min = Math.min(...data.map(item => item.value))
  const maxItem = data.find(item => item.value === max)
  const minItem = data.find(item => item.value === min)

  const summary = `${title} toont ${data.length} data punten met een totaal van ${total.toFixed(1)} en een gemiddelde van ${average.toFixed(1)}. De hoogste waarde is ${max} (${maxItem?.name}) en de laagste is ${min} (${minItem?.name}).`

  const keyPoints = [
    `Totaal: ${total.toFixed(1)}`,
    `Gemiddelde: ${average.toFixed(1)}`,
    `Hoogste waarde: ${max} (${maxItem?.name})`,
    `Laagste waarde: ${min} (${minItem?.name})`,
    `Aantal data punten: ${data.length}`,
    `Grafiek type: ${chartType === 'bar' ? 'Staafgrafiek' : 'Lijngrafiek'}`
  ]

  return {
    summary,
    keyPoints
  }
}
