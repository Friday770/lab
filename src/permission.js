import router, { LastConstantRoutes } from './router'
import store from './store'
import { Message } from 'element-ui'
import NProgress from 'nprogress' // progress bar
import 'nprogress/nprogress.css' // progress bar style
import { getSecret, getToken } from '@/utils/auth' // get token from cookie
import getPageTitle from '@/utils/get-page-title'
import Layout from '@/layout'
// const _import = require('./router/_import_' + process.env.NODE_ENV)

NProgress.configure({ showSpinner: false }) // NProgress Configuration

const whiteList = ['/login', '/register', '/incompatible'] // no redirect whitelist

router.beforeEach(async(to, from, next) => {
  // start progress bar
  NProgress.start()
  // set page title
  document.title = getPageTitle(to.meta.title)

  // determine whether the user has logged in
  const hasToken = getToken()
  const hasSecret = getSecret()
  if (hasToken && hasSecret) {
    if (to.path === '/login') {
      // if is logged in, redirect to the home page
      next({ path: '/' })
      NProgress.done()
    } else {
      // determine whether the user has obtained his permission roles through getInfo
      const hasRoles = store.getters.roles && store.getters.roles.length > 0
      if (hasRoles) {
        next()
      } else {
        try {
          if (store.getters.menus.length === 0) {
            if (localStorage.getItem('selectedRole') !== null && localStorage.getItem('selectedRole') !== undefined && localStorage.getItem('selectedRole') !== '') {
              await store.dispatch('user/getInfo', localStorage.getItem('selectedRole')).then(res => {
                // res.menus.add(page404)
                const realRole = {}
                realRole.rolesid = [localStorage.getItem('selectedRole')]
                realRole.roles = [localStorage.getItem('selectedRoleName')]
                realRole.roleszh = [localStorage.getItem('selectedRoleNamezh')]
                store.dispatch('user/setRealRole', realRole)
                let menus = filterAsyncRouter(res.menus)
                // 将底层固定路由LastConstantRoutes传入渲染
                menus = menus.concat(LastConstantRoutes)
                global.antRouter = JSON.parse(JSON.stringify(menus)) // 将路由数据传递给全局变量，做侧边栏菜单渲染工作 *
                // 以下路由不需要做侧边栏渲染
                // Notification
                for (let i = 0; i < menus.length; i++) {
                  if (menus[i].path === '/notification') {
                    for (let k = 0; k < res.notification.length; k++) {
                      menus[i].children.push({
                        'path': '/notification/information/' + res.notification[k].id,
                        'meta': { 'tid': res.notification[k].tid },
                        'component': loadView('/notification/notificationViewer')
                      })
                    }
                  }
                  // ChatRoom
                  if (menus[i].path === '/chatRoom') {
                    menus[i].children.push({
                      'path': '/chatRoom/public',
                      'component': loadView('/chatRoom/chatRoomPublic')
                    })
                  }
                }
                store.dispatch('permission/generateRoutes', menus)
                router.addRoutes(menus) // 动态添加路由
              })
            } else {
              await store.dispatch('user/resetToken')
            }
          }
          next({ ...to, replace: true })
        } catch (error) {
          // remove token and go to login page to re-login
          await store.dispatch('user/resetToken')
          Message.error(error || 'Has Error')
          next(`/login?redirect=${to.path}`)
          NProgress.done()
        }
      }
    }
  } else {
    /* has no token*/

    if (whiteList.indexOf(to.path) !== -1) {
      // in the free login whitelist, go directly
      next()
    } else {
      // other pages that do not have permission to access are redirected to the login page.
      next(`/login?redirect=${to.path}`)
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  // finish progress bar
  NProgress.done()
})

// 遍历后台传来的路由字符串，转换为组件对象
function filterAsyncRouter(asyncRouterMap) {
  const accessedRouters = asyncRouterMap.filter(route => {
    if (route.component) {
      if (route.component === 'Layout') {
        route.component = Layout
      } else {
        route.component = loadView(route.component) // 导入组件
      }
    }
    if (route.children && route.children.length) {
      route.children = filterAsyncRouter(route.children)
    }
    return true
  })
  return accessedRouters
}

// 路由懒加载
export const loadView = (view) => {
  return (resolve) => require([`@/views${view}.vue`], resolve)
}

