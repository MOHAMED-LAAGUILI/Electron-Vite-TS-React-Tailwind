import { useState } from "react";
import { FileManager } from "@/components/file-manager";
import { type FileUploadDropzoneFile } from "@/components/file-upload-dropzone";
import Layout from "../components/layout/Layout";

export default function Blank3() {
   const [files, setFiles] = useState([
      {
         id: "1",
         modified: new Date().toISOString(),
         name: "Documents",
         path: "/Documents",
         size: "--",
         type: "folder",
      },
      {
         id: "2",
         modified: new Date().toISOString(),
         name: "Images",
         path: "/Images",
         size: "--",
         type: "folder",
      },
   ]);

   const addFiles = (path: string, uploads: FileUploadDropzoneFile[]) => {
      const newFiles = uploads.map(upload => ({
         id: crypto.randomUUID(),
         modified: new Date(upload.file.lastModified).toISOString(),
         name: upload.file.name,
         path: `${path}/${upload.file.name}`,
         size: formatFileSize(upload.file.size),
         type: "file" as const,
      }));

      setFiles(prev => [...prev, ...newFiles]);
   };

   function formatFileSize(bytes: number): string {
      if (bytes === 0) return "0 B";
      const k = 1024;
      const sizes = ["B", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
   }

   const remove = (id: string) => {
      setFiles(prev => prev.filter(file => file.id !== id));
   };

   const move = (file: any, targetPath: string) => {
      setFiles(prev =>
         prev.map(item =>
            item.id === file.id
               ? {
                    ...item,
                    path: `${targetPath}/${item.name}`,
                 }
               : item
         )
      );
   };

   return (
      <Layout>
         <FileManager
            files={files}
            onUpload={addFiles}
            onDelete={file => remove(file.id)}
            onMove={move}
            defaultPath="/components/tables"
         />
      </Layout>
   );
}
