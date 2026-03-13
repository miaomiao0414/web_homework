import request from '@/utils/request'
import { start } from 'nprogress'

export function page(params) {
  return request({
    url: '/classes',
    method: 'get',
    params: { // 使用 params 对象自动处理 URL 编码和参数拼接
      className: params.className,
      begin: params.begin,
      end: params.end,
      page: params.page,
      pageSize: params.pageSize
    }
  })
}

export function add(classInfo) {
  return request({
    url: '/classes',
    method: 'post',
    data: classInfo
  })
}

export function update(classInfo) {
  return request({
    url: '/classes',
    method: 'put',
    data: classInfo
  })
}

export function deleteById(id) {
  return request({
    url: '/classes/' + id,
    method: 'delete'
  })
}

export function getById(id) { 
  return request({
    url: '/classes/' + id,
    method: 'get'
  })
}

export function getClassList() {
  return request({
    url: '/classes/list',  
    method: 'get'
  })
}