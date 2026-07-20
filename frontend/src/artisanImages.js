const professionImageMap = [
  { match: ['plomb'], avatar: 'african,plumber,portrait', cover: 'african,plumber,work' },
  { match: ['electric', 'électric'], avatar: 'african,electrician,portrait', cover: 'african,electrician,work' },
  { match: ['coutur'], avatar: 'african,seamstress,portrait', cover: 'african,tailor,sewing' },
  { match: ['menuis', 'charpent'], avatar: 'african,carpenter,portrait', cover: 'african,carpenter,workshop' },
  { match: ['peint'], avatar: 'african,painter,portrait', cover: 'african,painter,house' },
  { match: ['nettoy'], avatar: 'african,cleaner,portrait', cover: 'african,cleaning,service' },
  { match: ['jardin'], avatar: 'african,gardener,portrait', cover: 'african,gardener,work' },
  { match: ['electromenager', 'électroménager'], avatar: 'african,technician,portrait', cover: 'african,technician,appliance' }
]

function queryFor(profession, type) {
  const value = (profession || '').toLowerCase()
  const found = professionImageMap.find(item => item.match.some(word => value.includes(word)))
  return found?.[type] || (type === 'avatar' ? 'african,artisan,portrait' : 'african,artisan,work')
}

export function artisanAvatar(src, profession) {
  return src || `https://source.unsplash.com/240x240/?${queryFor(profession, 'avatar')}`
}

export function artisanCover(src, profession) {
  return src || `https://source.unsplash.com/800x500/?${queryFor(profession, 'cover')}`
}
