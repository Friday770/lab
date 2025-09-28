import request from '@/utils/request'

export function login(data) {
  return request({
    url: '/user/login',
    method: 'post',
    data: data
  })
}

export function register(data) {
  return request({
    url: '/user/register',
    method: 'post',
    data: data
  })
}

export function deleteUser(deleteIDs) {
  return request({
    url: '/user/delete/' + deleteIDs,
    method: 'delete'
  })
}

export function getInfo(token, roleId) {
  return request({
    url: '/user/info/' + roleId,
    method: 'get',
    params: { token }
  })
}

export function getUserById(id) {
  return request({
    url: '/user/getUserById/' + id,
    method: 'get'
  })
}

export function getTeacherList() {
  return request({
    url: '/user/getTeacherLists',
    method: 'get'
  })
}

export function getAllRoles() {
  return request({
    url: '/user/getAllRoles',
    method: 'get'
  })
}

export function update(data) {
  return request({
    url: '/user/update',
    method: 'put',
    data: data
  })
}

export function logout() {
  return request({
    url: '/user/logout',
    method: 'get'
  })
}

export function getSelectedUsers(token, data) {
  return request({
    url: '/user/getAllUsers?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.userCondition
  })
}

export function getAllUsersNoPages() {
  return request({
    url: '/user/allUsersNoPages',
    method: 'get'
  })
}

export function getMenuByRoleID(rid) {
  return request({
    url: '/user/getMenu/' + rid,
    method: 'get'
  })
}

export function getCaptcha() {
  return request({
    url: '/user/createCaptcha',
    method: 'get',
    responseType: 'blob',
    timeout: 0
  })
}

export function ban(id, banedTime) {
  return request({
    url: '/user/ban?id=' + id + '&banedTime=' + banedTime,
    method: 'get'
  })
}

export function eraseBan(id) {
  return request({
    url: '/user/ease_ban?id=' + id,
    method: 'get'
  })
}

export function kickOut(id) {
  return request({
    url: '/user/kick_out?id=' + id,
    method: 'get'
  })
}
export function coverMenu(roleId,ids) {
  return request({
    url: '/user/coverMenu?'+"roleId=" + roleId + "&ids=" + ids,
    method: 'post',
  })
}

export function addMenu(roleId,data) {
  return request({
    url: '/user/addMenu?roleId=' + roleId,
    method: 'post',
    data:data,
  })
}

export function fetchInformation(uid, data) {
  return request({
    url: 'user/allInformation?' + '&uid=' + uid,
    method: 'post',
    data: data
  })
}
