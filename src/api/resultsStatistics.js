import request from '@/utils/request'

// 根据成果类别获取对应成果信息
export function searchResultsStatistics(tid) {
  return request({
    url: `/resultsStatistics/search`,
    method: 'get',
    params: { tid }
  })
}
