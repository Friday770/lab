import request from '@/utils/request'

export function getPage(currentPage, pageSize, data) {
  return request({
    url: '/device/classify/' + currentPage + '/' + pageSize,
    method: 'post',
    data: data
  })
}

export function getFilters() {
  return request({
    url: '/device',
    method: 'get'
  })
}

export function getTypes() {
  return request({
    url: '/device/types',
    method: 'get'
  })
}

export function deleteDevice(data) {
  return request({
    url: '/device',
    method: 'delete',
    data: data
  })
}

export function addDevice(data) {
  return request({
    url: '/device',
    method: 'post',
    data: data
  })
}

export function editDevice(data) {
  return request({
    url: '/device',
    method: 'put',
    data: data
  })
}

export function rentDevice(data) {
  return request({
    url: '/device/usage',
    method: 'post',
    data: data
  })
}

export function returnDevice(deviceId, returnDate) {
  return request({
    url: '/device/usage/' + deviceId + '/' + returnDate,
    method: 'put'
  })
}

export function deviceTimeLine(deviceId) {
  return request({
    url: '/device/' + deviceId,
    method: 'get'
  })
}

export function repairDevice(data) {
  return request({
    url: '/device/repair',
    method: 'post',
    data: data
  })
}

export function repairedDevice(data) {
  return request({
    url: '/device/repair',
    method: 'put',
    data: data
  })
}

