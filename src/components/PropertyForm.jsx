import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const EMPTY_FORM = {
  name: '',
  rent: '',
  area: '',
  layout: '',
  year_built: '',
  nearest_station: '',
  walk_minutes: '',
  floor_area: '',
  property_type: 'apartment',
  is_vacant: true,
  photo_url: '',
  has_parking: false,
  memo: '',
}

const toFormState = (property) => {
  if (!property) return { ...EMPTY_FORM }
  return {
    name: property.name ?? '',
    rent: property.rent ?? '',
    area: property.area ?? '',
    layout: property.layout ?? '',
    year_built: property.year_built ?? '',
    nearest_station: property.nearest_station ?? '',
    walk_minutes: property.walk_minutes ?? '',
    floor_area: property.floor_area ?? '',
    property_type: property.property_type ?? 'apartment',
    is_vacant: property.is_vacant ?? true,
    photo_url: property.photo_url ?? '',
    has_parking: property.has_parking ?? false,
    memo: property.memo ?? '',
  }
}

const toNullableInt = (value) => {
  if (value === '' || value === null || value === undefined) return null
  const n = Number.parseInt(value, 10)
  return Number.isFinite(n) ? n : null
}

const toNullableNumber = (value) => {
  if (value === '' || value === null || value === undefined) return null
  const n = Number.parseFloat(value)
  return Number.isFinite(n) ? n : null
}

const toNullableText = (value) => {
  if (value === '' || value === null || value === undefined) return null
  return value
}

export default function PropertyForm({ session, editingProperty, onSaved, onCancel }) {
  const [form, setForm] = useState(() => toFormState(editingProperty))
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [infoMessage, setInfoMessage] = useState('')

  useEffect(() => {
    setForm(toFormState(editingProperty))
    setErrorMessage('')
    setInfoMessage('')
  }, [editingProperty])

  const isEditing = Boolean(editingProperty?.id)

  const handleChange = (field) => (event) => {
    const { type, value, checked } = event.target
    setForm((prev) => ({
      ...prev,
      [field]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setInfoMessage('')

    if (!form.name.trim()) {
      setErrorMessage('物件名を入力してください。')
      return
    }
    const rentValue = toNullableInt(form.rent)
    if (rentValue === null || rentValue < 0) {
      setErrorMessage('家賃は 0 以上の数値で入力してください。')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        name: form.name.trim(),
        rent: rentValue,
        area: toNullableText(form.area),
        layout: toNullableText(form.layout),
        year_built: toNullableInt(form.year_built),
        nearest_station: toNullableText(form.nearest_station),
        walk_minutes: toNullableInt(form.walk_minutes),
        floor_area: toNullableNumber(form.floor_area),
        property_type: toNullableText(form.property_type),
        is_vacant: Boolean(form.is_vacant),
        photo_url: toNullableText(form.photo_url),
        has_parking: Boolean(form.has_parking),
        memo: toNullableText(form.memo),
      }

      if (isEditing) {
        const { error } = await supabase
          .from('properties')
          .update(payload)
          .eq('id', editingProperty.id)
        if (error) throw error
        setInfoMessage('物件情報を更新しました。')
      } else {
        const { error } = await supabase.from('properties').insert({
          ...payload,
          owner_id: session.user.id,
        })
        if (error) throw error
        setInfoMessage('物件を登録しました。')
        setForm({ ...EMPTY_FORM })
      }

      if (typeof onSaved === 'function') {
        onSaved()
      }
    } catch (error) {
      setErrorMessage(error.message || '保存に失敗しました。')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="property-form" onSubmit={handleSubmit}>
      <div className="property-form-header">
        <h2>{isEditing ? '物件を編集' : '新しい物件を登録'}</h2>
        {onCancel && (
          <button
            type="button"
            className="property-form-cancel"
            onClick={onCancel}
            disabled={submitting}
          >
            キャンセル
          </button>
        )}
      </div>

      <div className="property-form-grid">
        <label className="property-field property-field-wide">
          <span>
            物件名 <em className="required">*</em>
          </span>
          <input
            type="text"
            value={form.name}
            onChange={handleChange('name')}
            required
            placeholder="例: グランドメゾン渋谷 301"
          />
        </label>

        <label className="property-field">
          <span>
            家賃 (円/月) <em className="required">*</em>
          </span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.rent}
            onChange={handleChange('rent')}
            required
            placeholder="80000"
          />
        </label>

        <label className="property-field">
          <span>種別</span>
          <select value={form.property_type} onChange={handleChange('property_type')}>
            <option value="apartment">アパート (apartment)</option>
            <option value="mansion">マンション (mansion)</option>
            <option value="house">戸建て (house)</option>
          </select>
        </label>

        <label className="property-field">
          <span>エリア</span>
          <input
            type="text"
            value={form.area}
            onChange={handleChange('area')}
            placeholder="例: 東京都渋谷区"
          />
        </label>

        <label className="property-field">
          <span>間取り</span>
          <input
            type="text"
            value={form.layout}
            onChange={handleChange('layout')}
            placeholder="例: 1LDK"
          />
        </label>

        <label className="property-field">
          <span>築年 (西暦)</span>
          <input
            type="number"
            min="1900"
            max="2100"
            step="1"
            value={form.year_built}
            onChange={handleChange('year_built')}
            placeholder="2015"
          />
        </label>

        <label className="property-field">
          <span>専有面積 (㎡)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.floor_area}
            onChange={handleChange('floor_area')}
            placeholder="35.5"
          />
        </label>

        <label className="property-field">
          <span>最寄駅</span>
          <input
            type="text"
            value={form.nearest_station}
            onChange={handleChange('nearest_station')}
            placeholder="例: 渋谷駅"
          />
        </label>

        <label className="property-field">
          <span>徒歩 (分)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.walk_minutes}
            onChange={handleChange('walk_minutes')}
            placeholder="7"
          />
        </label>

        <label className="property-field property-field-wide">
          <span>写真 URL</span>
          <input
            type="url"
            value={form.photo_url}
            onChange={handleChange('photo_url')}
            placeholder="https://example.com/photo.jpg"
          />
        </label>

        <label className="property-field property-checkbox">
          <input
            type="checkbox"
            checked={form.is_vacant}
            onChange={handleChange('is_vacant')}
          />
          <span>空室として登録</span>
        </label>

        <label className="property-field property-checkbox">
          <input
            type="checkbox"
            checked={form.has_parking}
            onChange={handleChange('has_parking')}
          />
          <span>駐車場あり</span>
        </label>

        <label className="property-field property-field-wide">
          <span>メモ・備考</span>
          <textarea
            rows={3}
            value={form.memo}
            onChange={handleChange('memo')}
            placeholder="設備、内見時のメモなど自由に記入"
          />
        </label>
      </div>

      {errorMessage && <p className="property-form-error">{errorMessage}</p>}
      {infoMessage && <p className="property-form-info">{infoMessage}</p>}

      <div className="property-form-actions">
        <button type="submit" className="property-form-submit" disabled={submitting}>
          {submitting ? '保存中...' : isEditing ? '更新する' : '登録する'}
        </button>
      </div>
    </form>
  )
}
