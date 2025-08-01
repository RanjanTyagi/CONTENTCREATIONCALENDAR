'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import listPlugin from '@fullcalendar/list'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  Plus, 
  Filter, 
  Calendar as CalendarIcon,
  Grid,
  List,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Eye
} from 'lucide-react'
import { getContentItems, createContentItem, updateContentItem, deleteContentItem } from '@/lib/supabase'
import { ContentItem, ContentStatus } from '@/types'
import { formatDate, getStatusColor, getPlatformIcon } from '@/utils'
import toast from 'react-hot-toast'
import { cn } from '@/utils'

interface ContentCalendarProps {
  projectId: string | null
}

type ViewType = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'listWeek'

export function ContentCalendar({ projectId }: ContentCalendarProps) {
  const queryClient = useQueryClient()
  const [view, setView] = useState<ViewType>('dayGridMonth')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<ContentStatus | 'all'>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<ContentItem | null>(null)

  const { data: contentItemsResponse, isLoading } = useQuery(
    ['content-items', projectId],
    async () => {
      const response = await getContentItems(projectId || '')
      return response
    },
    {
      enabled: !!projectId,
    }
  )

  const contentItems = contentItemsResponse?.data || []

  const createContentMutation = useMutation(createContentItem, {
    onSuccess: () => {
      queryClient.invalidateQueries(['content-items', projectId])
      setShowCreateModal(false)
      toast.success('Content item created successfully!')
    },
    onError: () => {
      toast.error('Failed to create content item')
    },
  })

  const updateContentMutation = useMutation(updateContentItem, {
    onSuccess: () => {
      queryClient.invalidateQueries(['content-items', projectId])
      setSelectedEvent(null)
      toast.success('Content item updated successfully!')
    },
    onError: () => {
      toast.error('Failed to update content item')
    },
  })

  const deleteContentMutation = useMutation(deleteContentItem, {
    onSuccess: () => {
      queryClient.invalidateQueries(['content-items', projectId])
      setSelectedEvent(null)
      toast.success('Content item deleted successfully!')
    },
    onError: () => {
      toast.error('Failed to delete content item')
    },
  })

  const filteredContentItems = contentItems.filter((item: any) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const calendarEvents = filteredContentItems.map((item: any) => ({
    id: item.id,
    title: item.title,
    start: item.scheduled_date,
    end: item.scheduled_date,
    allDay: true,
    backgroundColor: getStatusColor(item.status).split(' ')[0].replace('bg-', ''),
    borderColor: getStatusColor(item.status).split(' ')[0].replace('bg-', ''),
    extendedProps: {
      status: item.status,
      platform: item.platform,
      content: item.content,
      assignedTo: item.assigned_to,
    }
  }))

  const handleDateSelect = (selectInfo: any) => {
    setShowCreateModal(true)
    // You can pre-fill the date in the modal
  }

  const handleEventClick = (clickInfo: any) => {
    const contentItem = contentItems.find((item: any) => item.id === clickInfo.event.id)
    if (contentItem) {
      setSelectedEvent(contentItem)
    }
  }

  const handleEventDrop = (dropInfo: any) => {
    const contentItem = contentItems.find((item: any) => item.id === dropInfo.event.id)
    if (contentItem) {
      updateContentMutation.mutate({ id: contentItem.id, updates: { scheduled_date: dropInfo.event.startStr } })
    }
  }

  if (!projectId) {
    return (
      <div className="text-center py-12">
        <CalendarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          Select a Project
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Choose a project to view its content calendar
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
            Content Calendar
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Plan and schedule your content across multiple platforms
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Content
        </button>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex flex-1 gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as ContentStatus | 'all')}
            className="input"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="review">Review</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setView('dayGridMonth')}
            className={cn(
              "btn btn-outline btn-sm",
              view === 'dayGridMonth' && "btn-primary"
            )}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('timeGridWeek')}
            className={cn(
              "btn btn-outline btn-sm",
              view === 'timeGridWeek' && "btn-primary"
            )}
          >
            <CalendarIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('listWeek')}
            className={cn(
              "btn btn-outline btn-sm",
              view === 'listWeek' && "btn-primary"
            )}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar */}
      <div className="card">
        <div className="p-6">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: '',
            }}
            initialView={view}
            editable={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            events={calendarEvents}
            select={handleDateSelect}
            eventClick={handleEventClick}
            eventDrop={handleEventDrop}
            height="auto"
            eventContent={(arg) => (
              <div className="p-1">
                <div className="flex items-center space-x-1">
                  <span className="text-xs">{getPlatformIcon(arg.event.extendedProps.platform)}</span>
                  <span className="text-xs font-medium truncate">{arg.event.title}</span>
                </div>
                <div className={cn(
                  "text-xs px-1 py-0.5 rounded mt-1",
                  getStatusColor(arg.event.extendedProps.status)
                )}>
                  {arg.event.extendedProps.status}
                </div>
              </div>
            )}
          />
        </div>
      </div>

      {/* Create Content Modal */}
      {showCreateModal && (
        <CreateContentModal
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onSubmit={(data) => createContentMutation.mutate(data)}
          isLoading={createContentMutation.isLoading}
        />
      )}

      {/* Event Details Modal */}
      {selectedEvent && (
        <EventDetailsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onUpdate={(data) => updateContentMutation.mutate(data)}
          onDelete={() => deleteContentMutation.mutate(selectedEvent.id)}
          isLoading={updateContentMutation.isLoading || deleteContentMutation.isLoading}
        />
      )}
    </div>
  )
}

// Create Content Modal Component
interface CreateContentModalProps {
  projectId: string
  onClose: () => void
  onSubmit: (data: any) => void
  isLoading: boolean
}

function CreateContentModal({ projectId, onClose, onSubmit, isLoading }: CreateContentModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    platform: 'Instagram',
    scheduled_date: new Date().toISOString().split('T')[0],
    status: 'draft' as ContentStatus,
  })

  const platforms = ['Instagram', 'Facebook', 'Twitter', 'LinkedIn', 'TikTok', 'YouTube', 'Blog', 'Email']

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.title.trim() && formData.content.trim()) {
      onSubmit({
        ...formData,
        project_id: projectId,
        created_by: 'current-user-id', // This should come from auth context
        metadata: {
          tags: [],
          hashtags: [],
          mentions: [],
          media_urls: [],
          external_links: [],
          seo_keywords: [],
          target_audience: [],
        },
        ai_generated: false,
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-lg font-semibold mb-4">Create New Content</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                placeholder="Enter content title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Platform</label>
              <select
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                className="input"
              >
                {platforms.map(platform => (
                  <option key={platform} value={platform}>{platform}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Scheduled Date</label>
              <input
                type="date"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ContentStatus })}
                className="input"
              >
                <option value="draft">Draft</option>
                <option value="review">Review</option>
                <option value="approved">Approved</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Content</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="textarea"
              placeholder="Enter your content..."
              rows={6}
              required
            />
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
              disabled={isLoading || !formData.title.trim() || !formData.content.trim()}
            >
              {isLoading ? 'Creating...' : 'Create Content'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// Event Details Modal Component
interface EventDetailsModalProps {
  event: ContentItem
  onClose: () => void
  onUpdate: (data: any) => void
  onDelete: () => void
  isLoading: boolean
}

function EventDetailsModal({ event, onClose, onUpdate, onDelete, isLoading }: EventDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: event.title,
    content: event.content,
    platform: event.platform,
    scheduled_date: event.scheduled_date.split('T')[0],
    status: event.status,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate({
      id: event.id,
      ...formData,
    })
    setIsEditing(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Content Details</h3>
          <div className="flex space-x-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn btn-outline btn-sm"
            >
              <Edit className="w-4 h-4 mr-1" />
              Edit
            </button>
            <button
              onClick={onDelete}
              className="btn btn-destructive btn-sm"
              disabled={isLoading}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Delete
            </button>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Content</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="textarea"
                rows={6}
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Platform</label>
                <input
                  type="text"
                  value={formData.platform}
                  onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date</label>
                <input
                  type="date"
                  value={formData.scheduled_date}
                  onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as ContentStatus })}
                  className="input"
                >
                  <option value="draft">Draft</option>
                  <option value="review">Review</option>
                  <option value="approved">Approved</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn btn-outline flex-1"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={isLoading}
              >
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100">{event.title}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{event.content}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Platform:</span>
                <span className="ml-2">{getPlatformIcon(event.platform)} {event.platform}</span>
              </div>
              <div>
                <span className="font-medium">Status:</span>
                <span className={cn("ml-2 px-2 py-1 rounded text-xs", getStatusColor(event.status))}>
                  {event.status}
                </span>
              </div>
              <div>
                <span className="font-medium">Scheduled:</span>
                <span className="ml-2">{formatDate(event.scheduled_date)}</span>
              </div>
              <div>
                <span className="font-medium">Created:</span>
                <span className="ml-2">{formatDate(event.created_at)}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="btn btn-outline w-full"
            >
              Close
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
} 