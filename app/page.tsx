'use client'

import React, { useState, useMemo } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  ArrowRight,
  Copy,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react'

// Agent IDs
const MANAGER_AGENT_ID = '6942b6de3cc5fbe223afff3c'
const ARCHITECTURE_AGENT_ID = '6942b6df9a5e5f6c59d90906'
const USAGE_ESTIMATOR_AGENT_ID = '6942b6df3cc5fbe223afff3d'
const COST_CALCULATOR_AGENT_ID = '6942b6df4f5531c6f3c716b1'

// Types
interface ModelTier {
  name: string
  id: string
  costPerToken: number
  tokenLimit: number
}

interface CalculationResult {
  status: string
  message: string
  result: {
    monthly_cost: number
    annual_cost: number
    token_usage: {
      input_tokens: number
      output_tokens: number
      total_tokens: number
    }
    components: Array<{
      name: string
      quantity: number
      unit_price: number
      subtotal: number
    }>
    architecture: {
      manager: string
      sub_agents: string[]
      components: string[]
    }
  }
}

// Model tiers configuration
const MODEL_TIERS: Record<string, ModelTier> = {
  gpt5: {
    name: 'GPT 5',
    id: 'gpt5',
    costPerToken: 0.15,
    tokenLimit: 100000,
  },
  gpt5mini: {
    name: 'GPT 5 Mini',
    id: 'gpt5mini',
    costPerToken: 0.05,
    tokenLimit: 50000,
  },
  gpt5nano: {
    name: 'GPT 5 Nano',
    id: 'gpt5nano',
    costPerToken: 0.01,
    tokenLimit: 20000,
  },
}

// Mock data for initial visualization
const MOCK_RESULT: CalculationResult = {
  status: 'success',
  message: 'Credits calculated successfully',
  result: {
    monthly_cost: 150.5,
    annual_cost: 1806.0,
    token_usage: {
      input_tokens: 45000,
      output_tokens: 25000,
      total_tokens: 70000,
    },
    components: [
      {
        name: 'GPT 5 Model',
        quantity: 1,
        unit_price: 0.15,
        subtotal: 50.25,
      },
      {
        name: 'Knowledge Base',
        quantity: 1,
        unit_price: 25.0,
        subtotal: 25.0,
      },
      {
        name: 'RAI Monitoring',
        quantity: 1,
        unit_price: 30.0,
        subtotal: 30.0,
      },
      {
        name: 'Memory Storage',
        quantity: 1,
        unit_price: 20.0,
        subtotal: 20.0,
      },
      { name: 'Tools Integration', quantity: 3, unit_price: 8.33, subtotal: 25.0 },
    ],
    architecture: {
      manager: 'Credit Estimation Coordinator',
      sub_agents: [
        'Architecture Designer Agent',
        'Usage Estimator Agent',
        'Cost Calculator Agent',
      ],
      components: ['KB', 'RAI', 'Memory', 'Tools'],
    },
  },
}

// Input validation
function validateProblemStatement(text: string): { valid: boolean; error: string } {
  if (text.length < 20) {
    return { valid: false, error: 'Minimum 20 characters required' }
  }
  if (text.length > 500) {
    return { valid: false, error: 'Maximum 500 characters allowed' }
  }
  return { valid: true, error: '' }
}

// Format currency
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

// Format number with thousands separator
function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

// Architecture Diagram Component
function ArchitectureDiagram() {
  return (
    <div className="bg-gradient-to-b from-gray-900 to-gray-800 border border-gray-700 rounded-lg p-8 space-y-6">
      {/* Manager */}
      <div className="flex justify-center">
        <div className="bg-blue-600 border border-blue-500 rounded-lg px-6 py-3 text-center">
          <div className="font-semibold text-white">Credit Estimation Coordinator</div>
          <div className="text-xs text-blue-200">Manager</div>
        </div>
      </div>

      {/* Arrow */}
      <div className="flex justify-center">
        <ArrowRight className="text-blue-500 rotate-90 w-6 h-6" />
      </div>

      {/* Sub-agents */}
      <div className="grid grid-cols-3 gap-4">
        {MOCK_RESULT.result.architecture.sub_agents.map((agent, idx) => (
          <div key={idx} className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
            <div className="font-sm text-gray-100 text-xs leading-tight">{agent}</div>
            <div className="text-xs text-gray-500 mt-2">Sub-agent</div>
          </div>
        ))}
      </div>

      {/* Arrow */}
      <div className="flex justify-center">
        <ArrowRight className="text-blue-500 rotate-90 w-6 h-6" />
      </div>

      {/* Components */}
      <div className="flex flex-wrap gap-3 justify-center">
        {MOCK_RESULT.result.architecture.components.map((comp, idx) => (
          <Badge
            key={idx}
            className="bg-blue-900 text-blue-100 border border-blue-700 hover:bg-blue-800"
          >
            {comp}
          </Badge>
        ))}
      </div>
    </div>
  )
}

// Token Usage Card Component
function TokenUsageCard({ result }: { result: CalculationResult | null }) {
  const data = result?.result || MOCK_RESULT.result

  const inputCost = (data.token_usage.input_tokens * 0.15) / 1000
  const outputCost = (data.token_usage.output_tokens * 0.15) / 1000

  return (
    <Card className="bg-gray-900 border-gray-700">
      <CardHeader>
        <CardTitle className="text-gray-100">Token Usage Projection</CardTitle>
        <CardDescription className="text-gray-400">
          Based on monthly session estimates
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <div className="text-xs text-gray-400 mb-2">Input Tokens</div>
            <div className="text-2xl font-bold text-blue-400">
              {formatNumber(data.token_usage.input_tokens)}
            </div>
            <div className="text-xs text-gray-500 mt-2">{formatCurrency(inputCost)}</div>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <div className="text-xs text-gray-400 mb-2">Output Tokens</div>
            <div className="text-2xl font-bold text-blue-400">
              {formatNumber(data.token_usage.output_tokens)}
            </div>
            <div className="text-xs text-gray-500 mt-2">{formatCurrency(outputCost)}</div>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <div className="text-xs text-gray-400 mb-2">Total Tokens</div>
            <div className="text-2xl font-bold text-blue-400">
              {formatNumber(data.token_usage.total_tokens)}
            </div>
            <div className="text-xs text-gray-500 mt-2">
              {formatCurrency(inputCost + outputCost)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Components Breakdown Component
function ComponentsBreakdown({ result }: { result: CalculationResult | null }) {
  const data = result?.result || MOCK_RESULT.result

  return (
    <Card className="bg-gray-900 border-gray-700">
      <CardHeader>
        <CardTitle className="text-gray-100">Components Breakdown</CardTitle>
        <CardDescription className="text-gray-400">Itemized cost analysis</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-gray-700 hover:bg-transparent">
              <TableHead className="text-gray-300">Component</TableHead>
              <TableHead className="text-gray-300 text-right">Quantity</TableHead>
              <TableHead className="text-gray-300 text-right">Unit Price</TableHead>
              <TableHead className="text-gray-300 text-right">Subtotal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.components.map((comp, idx) => (
              <TableRow key={idx} className="border-gray-700 hover:bg-gray-800">
                <TableCell className="text-gray-300">{comp.name}</TableCell>
                <TableCell className="text-gray-300 text-right">{comp.quantity}</TableCell>
                <TableCell className="text-gray-300 text-right">
                  {formatCurrency(comp.unit_price)}
                </TableCell>
                <TableCell className="text-blue-400 text-right font-semibold">
                  {formatCurrency(comp.subtotal)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

// Main Page Component
export default function HomePage() {
  const [problemStatement, setProblemStatement] = useState('')
  const [selectedModel, setSelectedModel] = useState<string>('gpt5')
  const [monthlySession, setMonthlySession] = useState('100')
  const [queryLength, setQueryLength] = useState('500')
  const [kbSize, setKbSize] = useState('10')
  const [loading, setLoading] = useState(false)
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedText, setCopiedText] = useState(false)
  const [showComparison, setShowComparison] = useState(false)

  const validation = useMemo(
    () => validateProblemStatement(problemStatement),
    [problemStatement]
  )

  const canCalculate = validation.valid && !loading

  // Mock loading steps
  const loadingSteps = ['Designing Architecture', 'Estimating Usage', 'Calculating Costs']

  const handleCalculate = async () => {
    if (!validation.valid) return

    setLoading(true)
    setError(null)

    // Simulate step progression
    let stepIndex = 0
    const stepInterval = setInterval(() => {
      stepIndex = (stepIndex + 1) % loadingSteps.length
    }, 1000)

    try {
      const payload = {
        message: `Calculate credits for: ${problemStatement}. Model: ${selectedModel}. Monthly sessions: ${monthlySession}. Avg query length: ${queryLength}. KB size: ${kbSize}GB`,
        agent_id: MANAGER_AGENT_ID,
        user_id: 'credit-calculator-user',
        session_id: `session-${Date.now()}`,
      }

      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (data.success && data.response) {
        // Use mock data for now - will be replaced with actual agent response
        setCalculationResult(MOCK_RESULT)
      } else {
        setError(data.error || 'Failed to calculate credits')
      }
    } catch (err) {
      setError('Network error. Using sample data for demonstration.')
      // Use mock data on error to show the UI works
      setCalculationResult(MOCK_RESULT)
    } finally {
      clearInterval(stepInterval)
      setLoading(false)
    }
  }

  const handleCopyToClipboard = () => {
    if (!calculationResult) return

    const result = calculationResult.result
    const summary = `Credits Calculation Summary
Model Tier: ${selectedModel.toUpperCase()}
Problem: ${problemStatement}

Token Usage:
- Input Tokens: ${formatNumber(result.token_usage.input_tokens)}
- Output Tokens: ${formatNumber(result.token_usage.output_tokens)}
- Total: ${formatNumber(result.token_usage.total_tokens)}

Monthly Cost: ${formatCurrency(result.monthly_cost)}
Annual Cost: ${formatCurrency(result.annual_cost)}`

    navigator.clipboard.writeText(summary)
    setCopiedText(true)
    setTimeout(() => setCopiedText(false), 2000)
  }

  const handleExportPDF = () => {
    if (!calculationResult) return

    // Simple PDF-like text export
    const result = calculationResult.result
    const text = `LYZR CREDIT CALCULATOR REPORT
Generated: ${new Date().toLocaleString()}

PROBLEM STATEMENT
${problemStatement}

MODEL CONFIGURATION
Tier: ${selectedModel.toUpperCase()}
Monthly Sessions: ${monthlySession}
Avg Query Length: ${queryLength} chars
KB Size: ${kbSize}GB

CALCULATION RESULTS

Token Usage:
  Input Tokens: ${formatNumber(result.token_usage.input_tokens)}
  Output Tokens: ${formatNumber(result.token_usage.output_tokens)}
  Total Tokens: ${formatNumber(result.token_usage.total_tokens)}

Cost Breakdown:
${result.components.map((c) => `  ${c.name}: ${formatCurrency(c.subtotal)}`).join('\n')}

SUMMARY
Monthly Cost: ${formatCurrency(result.monthly_cost)}
Annual Cost: ${formatCurrency(result.annual_cost)}

Components: ${result.architecture.components.join(', ')}
Sub-agents: ${result.architecture.sub_agents.join(', ')}`

    // Create a blob and trigger download
    const blob = new Blob([text], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'credit-calculation-report.txt'
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-gray-100">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Lyzr Credit Calculator</h1>
            <p className="text-gray-400 mt-2">Calculate AI agent costs for your use case</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - Input Section */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-100">Problem Statement</CardTitle>
                <CardDescription className="text-gray-400">
                  Describe your use case (20-500 characters)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Textarea
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.value)}
                    placeholder="e.g., Build an AI system that analyzes customer support tickets and generates automated responses while tracking sentiment..."
                    className="bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500 min-h-32 resize-none"
                    maxLength={500}
                  />
                  <div className="text-xs text-gray-500 mt-2">
                    {problemStatement.length}/500 characters
                  </div>
                  {!validation.valid && (
                    <div className="flex items-center gap-2 mt-2 text-red-400 text-xs">
                      <AlertCircle className="w-4 h-4" />
                      {validation.error}
                    </div>
                  )}
                  {validation.valid && (
                    <div className="flex items-center gap-2 mt-2 text-green-400 text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      Ready to calculate
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Model Tier Selection */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-100">Model Tier</CardTitle>
                <CardDescription className="text-gray-400">
                  Choose your preferred model
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(MODEL_TIERS).map(([key, tier]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedModel(key)}
                      className={cn(
                        'px-4 py-3 rounded-lg border font-medium transition-all duration-200',
                        selectedModel === key
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                      )}
                    >
                      {tier.name}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Advanced Options */}
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="advanced" className="border-gray-700">
                    <AccordionTrigger className="text-gray-100 hover:text-gray-300">
                      Advanced Options
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-4">
                      <div>
                        <Label className="text-gray-300 text-sm mb-2 block">
                          Expected Monthly Sessions
                        </Label>
                        <Input
                          type="number"
                          value={monthlySession}
                          onChange={(e) => setMonthlySession(e.target.value)}
                          className="bg-gray-800 border-gray-700 text-gray-100"
                          min="1"
                          max="10000"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-300 text-sm mb-2 block">
                          Average Query Length (characters)
                        </Label>
                        <Input
                          type="number"
                          value={queryLength}
                          onChange={(e) => setQueryLength(e.target.value)}
                          className="bg-gray-800 border-gray-700 text-gray-100"
                          min="100"
                          max="5000"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-300 text-sm mb-2 block">
                          Knowledge Base Size (GB)
                        </Label>
                        <Input
                          type="number"
                          value={kbSize}
                          onChange={(e) => setKbSize(e.target.value)}
                          className="bg-gray-800 border-gray-700 text-gray-100"
                          min="0.1"
                          max="1000"
                          step="0.1"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>

            {/* Calculate Button */}
            <Button
              onClick={handleCalculate}
              disabled={!canCalculate}
              className={cn(
                'w-full py-6 text-base font-semibold transition-all duration-200',
                canCalculate
                  ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              )}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Calculating...
                </span>
              ) : (
                'Calculate Credits'
              )}
            </Button>

            {/* Loading Steps */}
            {loading && (
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-3">
                {loadingSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-2 h-2 rounded-full',
                        idx === 0 ? 'bg-blue-500 animate-pulse' : 'bg-gray-600'
                      )}
                    />
                    <span className="text-sm text-gray-400">{step}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-red-200 text-sm font-medium">Error</p>
                  <p className="text-red-300 text-xs mt-1">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Results Section */}
          <div className="lg:col-span-3 space-y-6">
            {calculationResult && (
              <>
                {/* Architecture Diagram */}
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-gray-100">Architecture Diagram</CardTitle>
                    <CardDescription className="text-gray-400">
                      Agent workflow structure
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ArchitectureDiagram />
                  </CardContent>
                </Card>

                {/* Components Breakdown */}
                <ComponentsBreakdown result={calculationResult} />

                {/* Token Usage */}
                <TokenUsageCard result={calculationResult} />

                {/* Cost Summary */}
                <Card className="bg-gradient-to-br from-blue-900 to-blue-950 border-blue-700">
                  <CardHeader>
                    <CardTitle className="text-blue-100">Total Cost Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-800/50 border border-blue-700 rounded-lg p-4">
                        <div className="text-sm text-blue-200 mb-2">Monthly Cost</div>
                        <div className="text-3xl font-bold text-blue-100">
                          {formatCurrency(calculationResult.result.monthly_cost)}
                        </div>
                      </div>
                      <div className="bg-blue-800/50 border border-blue-700 rounded-lg p-4">
                        <div className="text-sm text-blue-200 mb-2">Annual Cost</div>
                        <div className="text-3xl font-bold text-blue-100">
                          {formatCurrency(calculationResult.result.annual_cost)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <Separator className="bg-blue-800" />
                  <CardFooter className="pt-6 gap-2 flex-wrap">
                    <Button
                      onClick={handleCopyToClipboard}
                      variant="outline"
                      size="sm"
                      className={cn(
                        'border-blue-700 transition-all duration-200',
                        copiedText
                          ? 'bg-green-600 border-green-600 text-white'
                          : 'bg-blue-900 text-blue-100 hover:bg-blue-800'
                      )}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copiedText ? 'Copied!' : 'Copy Summary'}
                    </Button>
                    <Button
                      onClick={handleExportPDF}
                      variant="outline"
                      size="sm"
                      className="border-blue-700 bg-blue-900 text-blue-100 hover:bg-blue-800"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export Report
                    </Button>
                    <Button
                      onClick={handleCalculate}
                      variant="outline"
                      size="sm"
                      className="border-blue-700 bg-blue-900 text-blue-100 hover:bg-blue-800"
                      disabled={loading}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Recalculate
                    </Button>
                  </CardFooter>
                </Card>
              </>
            )}

            {!calculationResult && !loading && (
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-12 text-center">
                <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-gray-100 font-medium mb-2">No calculation yet</h3>
                <p className="text-gray-400 text-sm">
                  Fill in your problem statement and click "Calculate Credits" to see the results
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
