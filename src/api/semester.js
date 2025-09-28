import request from '@/utils/request'

export function getSemester(data) {
  return request({
    url: '/semester/query',
    method: 'post',
    data: data.semesterCondition
  })
}

export function getSemesterByPage(data) {
  return request({
    url: '/semester/queryByPage?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.semesterCondition
  })
}

export function saveSemester(data) {
  return request({
    url: '/semester/save',
    method: 'post',
    data: data
  })
}

export function updateSemester(data) {
  return request({
    url: '/semester/update',
    method: 'put',
    data: data
  })
}

export function deleteSemester(deleteIDs) {
  return request({
    url: '/semester/delete/' + deleteIDs,
    method: 'delete'
  })
}

export function thisSemester() {
  return request({
    url: '/semester/thisSemester/',
    method: 'get'
  })
}

export function preSemester() {
  return request({
    url: '/semester/preSemester/',
    method: 'get'
  })
}
