import { useState } from "react"

import Layout from "../components/layout/Layout"
import { FileManager } from "@/components/file-manager"
import { type FileUploadDropzoneFile } from "@/components/file-upload-dropzone"

export default function Blank3() {
  const [files, setFiles] = useState([
    {
      id: "1",
      name: "Documents",
      type: "folder",
      path: "/Documents",
      size: "--",
      modified: new Date().toISOString(),
    },
    {
      id: "2",
      name: "Images",
      type: "folder",
      path: "/Images",
      size: "--",
      modified: new Date().toISOString(),
    },
   
  ])

  const addFiles = (path: string, uploads: FileUploadDropzoneFile[]) => {
    const newFiles = uploads.map((upload) => ({
      id: crypto.randomUUID(),
      name: upload.file.name,
      type: "file" as const,
      path: `${path}/${upload.file.name}`,
      size: formatFileSize(upload.file.size),
      modified: new Date(upload.file.lastModified).toISOString(),
    }))

    setFiles((prev) => [...prev, ...newFiles])
  }

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 B"
    const k = 1024
    const sizes = ["B", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  const remove = (id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id))
  }

  const move = (file: any, targetPath: string) => {
    setFiles((prev) =>
      prev.map((item) =>
        item.id === file.id
          ? {
              ...item,
              path: `${targetPath}/${item.name}`,
            }
          : item,
      ),
    )
  }

  return (
    <Layout>
      <FileManager
        files={files}
        onUpload={addFiles}
        onDelete={(file) => remove(file.id)}
        onMove={move}
        defaultPath="/components/tables"
      />
    </Layout>
  )
}