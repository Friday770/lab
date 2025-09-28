import request from '@/utils/request'

export function getAttendance(token, data) {
  return request({
    url: '/attendance/query?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.condition
  })
}

export function getAttendanceByDay(token, data) {
  return request({
    url: '/attendance/dayDetail',
    method: 'post',
    data: data.condition
  })
}

export function getStatistics(token, data) {
  return request({
    url: '/attendance/statistics',
    method: 'post',
    data: data.condition
  })
}

export function getDailyRank(token, time, teacher) {
  return request({
    url: '/attendance/dayRank?time=' + time + '&teacher=' + teacher,
    method: 'get'
  })
}

export function getMonthlyRank(token, start, end, teacher) {
  return request({
    url: '/attendance/monthRank?start=' + start + '&end=' + end + '&teacher=' + teacher,
    method: 'get'
  })
}

export function getPeriodPerson(token, data) {
  return request({
    url: '/attendance/periodPerson',
    method: 'post',
    data: data
  })
}

export function updateAttendance(token, data) {
  return request({
    url: '/attendance/update?time=' + data,
    method: 'get',
    timeout: 0
  })
}
export function applicationOfLeave(data) {
  return request({
    url: '/attendance/saveLeave',
    method: 'post',
    data: data

  })
}
export function updateLeave(id, data) {
  return request({
    url: `/attendance/updateLeave/${id}`, // 在这里使用传递进来的 id
    method: 'put',
    data: data // 传递更新的数据
  })
}

export function deleteLeave(id) {
  return request({
    url: `/attendance/deleteLeave/${id}`,
    method: 'delete'
  })
}
// export function fetchLeaveApplications(params) {
//   return request({
//     url: '/attendance/selectLeave?role='+ params.role + '&currentPage=' + params.currentPage + '&pageSize=' + params.pageSize,
//     method: 'get',
//   });
// }
// 菜单获取
export function fetchLeaveTypes() {
  return request({
    url: '/attendance/leaveTypes',
    method: 'get'
  })
}
// 统一处理审批
export function handleLeave(data) {
  return request({
    url: '/attendance/handleLeave',
    method: 'post',
    data: data

  })
}
// // 处理同意请求
// export function approveLeave(data) {
//   return request({
//     url: `/attendance/approveLeave/`, // 在这里使用传递进来的 id
//     method: 'post',
//     data:data
//   })
// }
// // 处理驳回请求
// export function overruleLeave(id, amendments) {
//   return request({
//     url: `/attendance/overruleLeave`, // 在这里使用传递进来的 id
//     method: 'post',
//     data: { id, amendments } // 传递更新的数据
//   })
// }
// // 处理拒绝请求
// export function rejectLeave(id) {
//   return request({
//     url: `/attendance/rejectLeave/${id}`, // 在这里使用传递进来的 id
//     method: 'put'
//   })
// }
// 撤回操作
export function withdrawLeave(id) {
  return request({
    url: '/attendance/withdrawLeave/' + id, // 在这里使用传递进来的 id
    method: 'get'
  })
}
// 步骤条
export function leaveProcess(data) {
  return request({
    url: '/attendance/leaveProcess?id=' + data.id,
    method: 'get'
  })
}
// 邮件->老师
export function sendLeaveSubmitMail(data) {
  return request({
    url: '/attendance/sendLeaveSubmitMail',
    method: 'post',
    data: data
  })
}
export function sendLeaveHandleMail(data) {
  return request({
    url: '/attendance/sendLeaveHandleMail',
    method: 'post',
    data: data
  })
}
export function getLeaveBySift(data) {
  return request({
    url: '/attendance/getLeaveBySift',
    method: 'post',
    data: data
  })
}

export function getLeaveByConditionAndPage(currentPage, pageSize, data) {
  return request({
    url: '/attendance/getLeaveByConditionAndPage?currentPage=' + currentPage + '&pageSize=' + pageSize,
    method: 'post',
    data: data
  })
}
