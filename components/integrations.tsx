'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  Zap, 
  Plus, 
  Settings, 
  Trash2, 
  ExternalLink,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  MessageSquare,
  FileText,
  Mail,
  Calendar
} from 'lucide-react'
import { getIntegrations, createIntegration } from '@/lib/supabase'
import { Integration, IntegrationType } from '@/types'
import { formatDate } from '@/utils'
import toast from 'react-hot-toast'

interface IntegrationsProps {
  projectId: string | null
}

export function Integrations({ projectId }: IntegrationsProps) {
  const queryClient = useQueryClient()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null)

  const { data: integrationsResponse, isLoading } = useQuery(
    ['integrations', projectId],
    async () => {
      const response = await getIntegrations(projectId || '')
      return response
    },
    { enabled: !!projectId }
  )

  const integrations = integrationsResponse?.data || []

  const createIntegrationMutation = useMutation(createIntegration, {
    onSuccess: () => {
      queryClient.invalidateQueries(['integrations', projectId])
      setShowCreateModal(false)
      toast.success('Integration created successfully!')
    },
    onError: () => {
      toast.error('Failed to create integration')
    },
  })

  const availableIntegrations = [
    {
      type: 'google_sheets' as IntegrationType,
      name: 'Google Sheets',
      description: 'Sync content calendar with Google Sheets',
      icon: FileText,
      color: 'bg-green-500',
      features: ['Import/Export data', 'Real-time sync', 'Custom mappings'],
      status: 'available' as const,
    },
    {
      type: 'notion' as IntegrationType,
      name: 'Notion',
      description: 'Connect with Notion databases and pages',
      icon: FileText,
      color: 'bg-black',
      features: ['Database sync', 'Page creation', 'Template support'],
      status: 'available' as const,
    },
    {
      type: 'slack' as IntegrationType,
      name: 'Slack',
      description: 'Send notifications and updates to Slack',
      icon: MessageSquare,
      color: 'bg-purple-500',
      features: ['Channel notifications', 'Status updates', 'Approval workflows'],
      status: 'available' as const,
    },
    {
      type: 'trello' as IntegrationType,
      name: 'Trello',
      description: 'Create Trello cards for content items',
      icon: Calendar,
      color: 'bg-blue-500',
      features: ['Card creation', 'List management', 'Due date sync'],
      status: 'coming_soon' as const,
    },
    {
      type: 'gmail' as IntegrationType,
      name: 'Gmail',
      description: 'Send content updates via email',
      icon: Mail,
      color: 'bg-red-500',
      features: ['Email notifications', 'Template emails', 'Scheduled sending'],
      status: 'coming_soon' as const,
    },
  ]

  if (!projectId) {
    return (
      <div className="text-center py-12">
        <Zap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          Select a Project
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Choose a project to manage integrations
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Integrations
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Connect with external tools to streamline your workflow
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Integration
        </button>
      </div>

      {/* Active Integrations */}
      {integrations && integrations.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Active Integrations</h3>
            <p className="card-description">
              Currently connected tools and their sync status
            </p>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              {integrations.map((integration: any) => {
                const integrationInfo = availableIntegrations.find(
                  i => i.type === integration.type
                )
                const Icon = integrationInfo?.icon || Zap
                
                return (
                  <div
                    key={integration.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 ${integrationInfo?.color} rounded-lg flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">{integration.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Last synced: {integration.last_sync ? formatDate(integration.last_sync) : 'Never'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className={`flex items-center space-x-1 text-sm ${
                        integration.is_active ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          integration.is_active ? 'bg-green-500' : 'bg-gray-400'
                        }`} />
                        <span>{integration.is_active ? 'Active' : 'Inactive'}</span>
                      </div>
                      <button
                        onClick={() => setSelectedIntegration(integration)}
                        className="btn btn-outline btn-sm"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Available Integrations */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Available Integrations</h3>
          <p className="card-description">
            Connect with these tools to enhance your workflow
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableIntegrations.map((integration, index) => {
              const Icon = integration.icon
              const isConnected = integrations.some((i: any) => i.type === integration.type)
              
              return (
                <motion.div
                  key={integration.type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 ${integration.color} rounded-lg flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    {isConnected ? (
                      <div className="flex items-center space-x-1 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Connected</span>
                      </div>
                    ) : integration.status === 'coming_soon' ? (
                      <div className="flex items-center space-x-1 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">Coming Soon</span>
                      </div>
                    ) : null}
                  </div>

                  <h4 className="font-semibold mb-2">{integration.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {integration.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    {integration.features.map((feature, i) => (
                      <div key={i} className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {integration.status === 'available' && !isConnected && (
                    <button
                      onClick={() => {
                        setShowCreateModal(true)
                        // You could pre-select this integration type
                      }}
                      className="btn btn-primary btn-sm w-full"
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Connect
                    </button>
                  )}

                  {isConnected && (
                    <div className="flex space-x-2">
                      <button className="btn btn-outline btn-sm flex-1">
                        <RefreshCw className="w-4 h-4 mr-1" />
                        Sync Now
                      </button>
                      <button className="btn btn-outline btn-sm">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {integration.status === 'coming_soon' && (
                    <button
                      disabled
                      className="btn btn-outline btn-sm w-full opacity-50 cursor-not-allowed"
                    >
                      Coming Soon
                    </button>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Create Integration Modal */}
      {showCreateModal && (
        <CreateIntegrationModal
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onSubmit={(data) => createIntegrationMutation.mutate(data)}
          isLoading={createIntegrationMutation.isLoading}
          availableIntegrations={availableIntegrations}
        />
      )}

      {/* Integration Settings Modal */}
      {selectedIntegration && (
        <IntegrationSettingsModal
          integration={selectedIntegration}
          onClose={() => setSelectedIntegration(null)}
        />
      )}
    </div>
  )
}

// Create Integration Modal Component
interface CreateIntegrationModalProps {
  projectId: string
  onClose: () => void
  onSubmit: (data: any) => void
  isLoading: boolean
  availableIntegrations: any[]
}

function CreateIntegrationModal({ 
  projectId, 
  onClose, 
  onSubmit, 
  isLoading, 
  availableIntegrations 
}: CreateIntegrationModalProps) {
  const [selectedType, setSelectedType] = useState<IntegrationType | ''>('')
  const [formData, setFormData] = useState({
    name: '',
    api_key: '',
    webhook_url: '',
    sync_frequency: 'manual' as const,
    sync_direction: 'bidirectional' as const,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedType && formData.name) {
      onSubmit({
        project_id: projectId,
        type: selectedType,
        name: formData.name,
        config: {
          api_key: formData.api_key,
          webhook_url: formData.webhook_url,
          sync_frequency: formData.sync_frequency,
          sync_direction: formData.sync_direction,
          mappings: {},
        },
        is_active: true,
      })
    }
  }

  const selectedIntegration = availableIntegrations.find(i => i.type === selectedType)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-lg font-semibold mb-4">Add Integration</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Integration Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as IntegrationType)}
              className="input"
              required
            >
              <option value="">Select an integration</option>
              {availableIntegrations
                .filter(i => i.status === 'available')
                .map(integration => (
                  <option key={integration.type} value={integration.type}>
                    {integration.name}
                  </option>
                ))}
            </select>
          </div>

          {selectedIntegration && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-medium mb-2">{selectedIntegration.name}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                {selectedIntegration.description}
              </p>
              <div className="space-y-1">
                {selectedIntegration.features.map((feature: string, i: number) => (
                  <div key={i} className="flex items-center space-x-2 text-sm">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Integration Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              placeholder="Enter a name for this integration"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">API Key (Optional)</label>
            <input
              type="password"
              value={formData.api_key}
              onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
              className="input"
              placeholder="Enter API key if required"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Webhook URL (Optional)</label>
            <input
              type="url"
              value={formData.webhook_url}
              onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
              className="input"
              placeholder="Enter webhook URL if required"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Sync Frequency</label>
              <select
                value={formData.sync_frequency}
                onChange={(e) => setFormData({ ...formData, sync_frequency: e.target.value as any })}
                className="input"
              >
                <option value="manual">Manual</option>
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sync Direction</label>
              <select
                value={formData.sync_direction}
                onChange={(e) => setFormData({ ...formData, sync_direction: e.target.value as any })}
                className="input"
              >
                <option value="import">Import Only</option>
                <option value="export">Export Only</option>
                <option value="bidirectional">Bidirectional</option>
              </select>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline flex-1"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={isLoading || !selectedType || !formData.name}
            >
              {isLoading ? 'Creating...' : 'Create Integration'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// Integration Settings Modal Component
interface IntegrationSettingsModalProps {
  integration: Integration
  onClose: () => void
}

function IntegrationSettingsModal({ integration, onClose }: IntegrationSettingsModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Integration Settings</h3>
          <button
            onClick={onClose}
            className="btn btn-outline btn-sm"
          >
            Close
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">{integration.name}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Type: {integration.type.replace('_', ' ')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Status:</span>
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                integration.is_active 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
              }`}>
                {integration.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div>
              <span className="font-medium">Last Sync:</span>
              <span className="ml-2">
                {integration.last_sync ? formatDate(integration.last_sync) : 'Never'}
              </span>
            </div>
            <div>
              <span className="font-medium">Sync Frequency:</span>
              <span className="ml-2 capitalize">
                {integration.config.sync_frequency}
              </span>
            </div>
            <div>
              <span className="font-medium">Sync Direction:</span>
              <span className="ml-2 capitalize">
                {integration.config.sync_direction}
              </span>
            </div>
          </div>

          <div className="flex space-x-3">
            <button className="btn btn-outline flex-1">
              <RefreshCw className="w-4 h-4 mr-2" />
              Sync Now
            </button>
            <button className="btn btn-outline flex-1">
              <ExternalLink className="w-4 h-4 mr-2" />
              Test Connection
            </button>
          </div>

          <div className="border-t pt-4">
            <button
              onClick={() => {
                // Handle delete
                onClose()
              }}
              className="btn btn-destructive w-full"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Integration
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
} 