import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const yenFormatter = new Intl.NumberFormat('ja-JP', {
  style: 'currency',
  currency: 'JPY',
  maximumFractionDigits: 0,
})

const PROPERTY_TYPE_LABEL = {
  apartment: 'アパート',
  mansion: 'マンション',
  house: '戸建て',
}

const formatRent = (rent) => {
  if (rent === null || rent === undefined) return '-'
  return yenFormatter.format(rent)
}

const formatStation = (station, minutes) => {
  if (!station && !minutes) return null
  if (station && minutes !== null && minutes !== undefined && minutes !== '') {
    return `${station} 徒歩${minutes}分`
  }
  return station || `徒歩${minutes}分`
}

export default function PropertyList({ reloadKey, onEdit }) {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setErrorMessage('')
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false })

      if (cancelled) return

      if (error) {
        setErrorMessage(error.message)
        setProperties([])
      } else {
        setProperties(data ?? [])
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const toggleExpand = (id) => {
    setExpandedId((current) => (current === id ? null : id))
  }

  const handleDelete = async (property) => {
    const ok = window.confirm(`「${property.name}」を本当に削除しますか?`)
    if (!ok) return

    setDeletingId(property.id)
    setErrorMessage('')
    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', property.id)
    setDeletingId(null)

    if (error) {
      setErrorMessage(error.message)
      return
    }
    setProperties((prev) => prev.filter((p) => p.id !== property.id))
  }

  if (loading) {
    return <p className="property-list-empty">読み込み中...</p>
  }

  return (
    <div className="property-list">
      {errorMessage && <p className="property-list-error">{errorMessage}</p>}

      {properties.length === 0 ? (
        <p className="property-list-empty">
          まだ物件が登録されていません。上のボタンから登録してみましょう。
        </p>
      ) : (
        <ul className="property-cards">
          {properties.map((property) => {
            const stationLine = formatStation(
              property.nearest_station,
              property.walk_minutes,
            )
            const isExpanded = expandedId === property.id
            const isDeleting = deletingId === property.id

            return (
              <li key={property.id} className="property-card">
                <div className="property-card-main">
                  <div className="property-card-thumb">
                    {property.photo_url ? (
                      <img src={property.photo_url} alt={property.name} />
                    ) : (
                      <span className="property-card-thumb-fallback" aria-hidden="true">
                        🏠
                      </span>
                    )}
                  </div>

                  <div className="property-card-body">
                    <div className="property-card-title-row">
                      <h3 className="property-card-name">{property.name}</h3>
                      <span
                        className={`property-badge ${
                          property.is_vacant
                            ? 'property-badge-vacant'
                            : 'property-badge-occupied'
                        }`}
                      >
                        {property.is_vacant ? '空室' : '入居中'}
                      </span>
                      {property.has_parking && (
                        <span className="property-badge property-badge-parking">
                          駐車場あり
                        </span>
                      )}
                    </div>

                    <p className="property-card-rent">{formatRent(property.rent)}</p>

                    <p className="property-card-meta">
                      {property.area && <span>{property.area}</span>}
                      {stationLine && <span>{stationLine}</span>}
                      {property.layout && <span>{property.layout}</span>}
                    </p>

                    <div className="property-card-actions">
                      <button
                        type="button"
                        className="property-card-toggle"
                        onClick={() => toggleExpand(property.id)}
                      >
                        {isExpanded ? '詳細を閉じる' : '詳細を見る'}
                      </button>
                      <button
                        type="button"
                        className="property-card-edit"
                        onClick={() => onEdit?.(property)}
                      >
                        編集
                      </button>
                      <button
                        type="button"
                        className="property-card-delete"
                        onClick={() => handleDelete(property)}
                        disabled={isDeleting}
                      >
                        {isDeleting ? '削除中...' : '削除'}
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <dl className="property-card-details">
                    <div>
                      <dt>種別</dt>
                      <dd>
                        {PROPERTY_TYPE_LABEL[property.property_type] ??
                          property.property_type ??
                          '-'}
                      </dd>
                    </div>
                    <div>
                      <dt>築年</dt>
                      <dd>{property.year_built ? `${property.year_built}年` : '-'}</dd>
                    </div>
                    <div>
                      <dt>専有面積</dt>
                      <dd>{property.floor_area ? `${property.floor_area} ㎡` : '-'}</dd>
                    </div>
                    <div>
                      <dt>最寄駅</dt>
                      <dd>{property.nearest_station || '-'}</dd>
                    </div>
                    <div>
                      <dt>徒歩</dt>
                      <dd>
                        {property.walk_minutes !== null &&
                        property.walk_minutes !== undefined
                          ? `${property.walk_minutes} 分`
                          : '-'}
                      </dd>
                    </div>
                    <div>
                      <dt>駐車場</dt>
                      <dd>{property.has_parking ? 'あり' : 'なし'}</dd>
                    </div>
                    <div className="property-card-details-wide">
                      <dt>メモ</dt>
                      <dd>{property.memo || '-'}</dd>
                    </div>
                    <div className="property-card-details-wide">
                      <dt>登録日時</dt>
                      <dd>
                        {property.created_at
                          ? new Date(property.created_at).toLocaleString('ja-JP')
                          : '-'}
                      </dd>
                    </div>
                  </dl>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
