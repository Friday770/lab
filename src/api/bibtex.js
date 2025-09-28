import request from '@/utils/request'

export function getAllEntries() {
  return request({
    url: '/bibtex/getAllEntries',
    method: 'get'
  })
}

export function getFieldsByEId(id) {
  return request({
    url: '/bibtex/getFieldsByEId/' + id,
    method: 'get'
  })
}
