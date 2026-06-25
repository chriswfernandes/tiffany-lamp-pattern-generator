import { useRef } from 'react'
import './Panel.css'

export default function ShapePanel({ description, onDescriptionChange, imagePreview, onImageChange }) {
  const fileRef = useRef(null)

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onImageChange(file, ev.target.result)
    reader.readAsDataURL(file)
  }

  function clearImage() {
    onImageChange(null, null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <section className="panel">
      <h2 className="panel-title">
        <span className="panel-icon">⬡</span> Lamp Shape
      </h2>

      <label className="field-label">Describe the shape</label>
      <textarea
        className="field-textarea"
        rows={3}
        placeholder="e.g. Classic Tiffany dome shade, 18 inches wide, flared at the bottom with a scalloped edge"
        value={description}
        onChange={e => onDescriptionChange(e.target.value)}
      />

      <label className="field-label">Or upload a reference image</label>
      <div className="upload-area" onClick={() => fileRef.current?.click()}>
        {imagePreview ? (
          <div className="image-preview-wrap">
            <img src={imagePreview} alt="Reference" className="image-preview" />
            <button className="clear-btn" onClick={e => { e.stopPropagation(); clearImage() }}>✕ Remove</button>
          </div>
        ) : (
          <div className="upload-placeholder">
            <div className="upload-icon">↑</div>
            <div>Click to upload image</div>
            <div className="upload-hint">JPG, PNG, WEBP up to 10MB</div>
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFile}
        />
      </div>
    </section>
  )
}
