import request from '@/utils/request'

export function page(params) {
    return request({
        url: '/students',
        method: 'get',
        params: { // 使用 params 对象自动处理 URL 编码和参数拼接
            studentName: params.studentName,
            studentId: params.studentId,
            education: params.education,
            classId: params.classId,
            page: params.page,
            pageSize: params.pageSize
        }
    })
}

export function add(studentInfo) {
  return request({
    url: '/students',
    method: 'post',
    data: studentInfo
  })
}

export function update(studentInfo) {
  return request({
    url: '/students',
    method: 'put',
    data: studentInfo
  })
}

export function deleteById(id) {
  return request({
    url: '/students/' + id,
    method: 'delete',
  })
}

export function batchDelete(ids) {
  return request({
    url: '/students/' + ids.join(','),
    method: 'delete',
  })
}

export function getById(id) {
  return request({
    url: '/students/' + id,
    method: 'get',
  })
}

export function recordViolation(id, count, points) {
  return request({
    url: `/students/${id}/violation`,
    method: 'post',
    params: {  
      count: count,
      points: points
    }
  })
}