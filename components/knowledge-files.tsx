'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useDropzone } from 'react-dropzone'
import { 
  Upload, 
  FileText, 
  Download, 
  Trash2, 
  Eye, 
  Search,
  Filter,
  File,
  FileImage,
  FileVideo,
  Archive
} from 'lucide-react'
import { 
  getKnowledgeFiles, 
  createKnowledgeFile, 
  uploadFile, 
  getFileUrl,
  deleteFile 
} from '@/lib/supabase'
import { KnowledgeFile } from '@/types'
import { formatDate, formatFileSize, getFileIcon } from '@/utils'
import toast from 'react-hot-toast'

interface KnowledgeFilesProps {
  projectId: string | null
}

export function KnowledgeFiles({ projectId }: KnowledgeFilesProps) {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedFile, setSelectedFile] = useState<KnowledgeFile | null>(null)

  const { data: files, isLoading } = useQuery(
    ['knowledge-files', projectId],
    () => getKnowledgeFiles(projectId || ''),
    { enabled: !!projectId }
  )

  const uploadFileMutation = useMutation(
    async ({ file, projectId }: { file: File; projectId: string }) => {
      const filePath = `${projectId}/${Date.now()}-${file.name}`
      
      // Upload file to storage
      const { data: uploadData, error: uploadError } = await uploadFile(file, filePath)
      if (uploadError) throw uploadError

      // Create database record
      const fileData = {
        project_id: projectId,
        name: file.name,
        file_path: filePath,
        file_type: file.type,
        file_size: file.size,
        uploaded_by: 'current-user-id', // This should come from auth context
        metadata: {
          extracted_text: '', // This would be populated by AI processing
          summary: '',
          keywords: [],
          document_type: 'other' as const,
        },
      }

      const { data: dbData, error: dbError } = await createKnowledgeFile(fileData)
      if (dbError) throw dbError

      return dbData
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['knowledge-files', projectId])
        toast.success('File uploaded successfully!')
      },
      onError: () => {
        toast.error('Failed to upload file')
      },
    }
  )

  const deleteFileMutation = useMutation(
    async (file: KnowledgeFile) => {
      // Delete from storage
      const { error: storageError } = await deleteFile(file.file_path)
      if (storageError) throw storageError

      // Delete from database
      const { error: dbError } = await deleteFile(file.id)
      if (dbError) throw dbError
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['knowledge-files', projectId])
        toast.success('File deleted successfully!')
      },
      onError: () => {
        toast.error('Failed to delete file')
      },
    }
  )

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (!projectId) {
      toast.error('Please select a project first')
      return
    }

    acceptedFiles.forEach(file => {
      uploadFileMutation.mutate({ file, projectId })
    })
  }, [projectId, uploadFileMutation])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
      'video/*': ['.mp4', '.mov', '.avi'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
  })

  const filteredFiles = files?.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = selectedType === 'all' || file.metadata?.document_type === selectedType
    return matchesSearch && matchesType
  }) || []

  const documentTypes = [
    { id: 'all', label: 'All Files', icon: File },
    { id: 'brand_guidelines', label: 'Brand Guidelines', icon: FileText },
    { id: 'brief', label: 'Briefs', icon: FileText },
    { id: 'reference', label: 'References', icon: Archive },
    { id: 'other', label: 'Other', icon: File },
  ]

  if (!projectId) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          Select a Project
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Choose a project to manage knowledge files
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
            Knowledge Files
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Upload and manage brand guidelines, briefs, and reference materials
          </p>
        </div>
      </div>

      {/* Upload Area */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Upload Files</h3>
          <p className="card-description">
            Drag and drop files here or click to browse. Supported formats: PDF, DOC, DOCX, TXT, Images, Videos (max 50MB)
          </p>
        </div>
        <div className="card-content">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragActive
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            {isDragActive ? (
              <p className="text-primary-600 dark:text-primary-400">Drop the files here...</p>
            ) : (
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  Drag and drop files here, or click to select files
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  PDF, DOC, DOCX, TXT, Images, Videos up to 50MB
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="input"
        >
          {documentTypes.map(type => (
            <option key={type.id} value={type.id}>{type.label}</option>
          ))}
        </select>
      </div>

      {/* Files List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            No files found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchTerm || selectedType !== 'all' 
              ? 'Try adjusting your search or filters' 
              : 'Upload your first knowledge file to get started'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFiles.map((file, index) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="card hover:shadow-lg transition-all duration-300"
            >
              <div className="card-header">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                      <span className="text-lg">{getFileIcon(file.file_type)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{file.name}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatFileSize(file.file_size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => window.open(getFileUrl(file.file_path), '_blank')}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title="View file"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = getFileUrl(file.file_path)
                        link.download = file.name
                        link.click()
                      }}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title="Download file"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteFileMutation.mutate(file)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-600"
                      title="Delete file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="card-content">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Type:</span>
                    <span className="capitalize">
                      {file.metadata?.document_type?.replace('_', ' ') || 'Unknown'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Uploaded:</span>
                    <span>{formatDate(file.created_at)}</span>
                  </div>
                  {file.metadata?.keywords?.length > 0 && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Keywords:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {file.metadata.keywords.slice(0, 3).map((keyword, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs"
                          >
                            {keyword}
                          </span>
                        ))}
                        {file.metadata.keywords.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{file.metadata.keywords.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="card-footer">
                <button
                  onClick={() => setSelectedFile(file)}
                  className="btn btn-outline btn-sm w-full"
                >
                  View Details
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* File Details Modal */}
      {selectedFile && (
        <FileDetailsModal
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
          onDelete={() => {
            deleteFileMutation.mutate(selectedFile)
            setSelectedFile(null)
          }}
        />
      )}
    </div>
  )
}

// File Details Modal Component
interface FileDetailsModalProps {
  file: KnowledgeFile
  onClose: () => void
  onDelete: () => void
}

function FileDetailsModal({ file, onClose, onDelete }: FileDetailsModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">File Details</h3>
          <button
            onClick={onDelete}
            className="btn btn-destructive btn-sm"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Delete
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
              <span className="text-2xl">{getFileIcon(file.file_type)}</span>
            </div>
            <div>
              <h4 className="font-medium">{file.name}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatFileSize(file.file_size)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">File Type:</span>
              <span className="ml-2">{file.file_type}</span>
            </div>
            <div>
              <span className="font-medium">Document Type:</span>
              <span className="ml-2 capitalize">
                {file.metadata?.document_type?.replace('_', ' ') || 'Unknown'}
              </span>
            </div>
            <div>
              <span className="font-medium">Uploaded:</span>
              <span className="ml-2">{formatDate(file.created_at)}</span>
            </div>
            <div>
              <span className="font-medium">File Path:</span>
              <span className="ml-2 font-mono text-xs">{file.file_path}</span>
            </div>
          </div>

          {file.metadata?.summary && (
            <div>
              <h5 className="font-medium mb-2">Summary</h5>
              <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-3 rounded">
                {file.metadata.summary}
              </p>
            </div>
          )}

          {file.metadata?.keywords?.length > 0 && (
            <div>
              <h5 className="font-medium mb-2">Keywords</h5>
              <div className="flex flex-wrap gap-2">
                {file.metadata.keywords.map((keyword, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              onClick={() => window.open(getFileUrl(file.file_path), '_blank')}
              className="btn btn-outline flex-1"
            >
              <Eye className="w-4 h-4 mr-2" />
              View File
            </button>
            <button
              onClick={() => {
                const link = document.createElement('a')
                link.href = getFileUrl(file.file_path)
                link.download = file.name
                link.click()
              }}
              className="btn btn-outline flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </button>
          </div>

          <button
            onClick={onClose}
            className="btn btn-outline w-full"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  )
} 