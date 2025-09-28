import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'

/**
 * Note: sub-menu only appear when route children.length >= 1
 * Detail see: https://panjiachen.github.io/vue-element-admin-site/guide/essentials/router-and-nav.html
 *
 * hidden: true                   if set true, item will not show in the sidebar(default is false)
 * alwaysShow: true               if set true, will always show the root menu
 *                                if not set alwaysShow, when item has more than one children route,
 *                                it will becomes nested mode, otherwise not show the root menu
 * redirect: noRedirect           if set noRedirect will no redirect in the breadcrumb
 * name:'router-name'             the name is used by <keep-alive> (must set!!!)
 * meta : {
    roles: ['admin','editor']    control the page roles (you can set multiple roles)
    title: 'title'               the name show in sidebar and breadcrumb (recommend set)
    icon: 'svg-name'/'el-icon-x' the icon show in the sidebar
    breadcrumb: false            if set false, the item will hidden in breadcrumb(default is true)
    activeMenu: '/example/list'  if set path, the sidebar will highlight the path you set
  }
 */

/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
export const constantRoutes = [
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true
  },
  {
    path: '/register',
    component: () => import('@/views/register/Register'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/errorpage/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/errorpage/401'),
    hidden: true
  },
  {
    path: '/incompatible',
    component: () => import('@/views/errorpage/incompatible'),
    hidden: true
  },
  {
    path: '',
    component: Layout,
    redirect: 'index',
    children: [{
      path: 'index',
      name: 'Index',
      component: () => import('@/views/index/index'),
      meta: { title: '主页', icon: 'el-icon-star-off', affix: true }
    }]
  },
  {
    path: '/manual',
    component: Layout,
    meta: { title: '学习指南', icon: 'el-icon-connection', roles: ['admin'] },
    redirect: '/studymanual',
    children: [{
      path: '/studymanual',
      name: 'StudyManual',
      component: () => import('@/views/studyManual/index'),
      meta: { title: '学习手册', icon: 'el-icon-postcard', affix: false }
    },
    {
      path: '/guidelines',
      name: 'Guidelines',
      component: () => import('@/views/studyManual/guidelines'),
      meta: { title: '办事指南', icon: 'tab', affix: false }
    }
    ]
  },
  {
    path: '/profile',
    component: Layout,
    redirect: '/profile/index',
    hidden: true,
    children: [
      {
        path: 'index',
        component: () => import('@/views/profile/index'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user', noCache: true }
      }
    ]
  }
]

export const LastConstantRoutes = [
  {
    path: '/about',
    component: Layout,
    meta: { title: '关于此系统', icon: 'guide', roles: ['admin'] },
    redirect: '/about/versions',
    children: [
      {
        path: 'versions',
        component: () => import('@/views/about/version'),
        name: 'Versions',
        meta: { title: 'GitLab代码托管', icon: 'documentation', noCache: true }
      },
      {
        path: 'team',
        component: () => import('@/views/about/contribution'),
        name: 'Team',
        meta: { title: '功能开发详情', icon: 'star', noCache: true }
      }
    ]
  }
]
/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 * 现在路由从后端获取，此处失效！修改此处无效，请勿修改此处，如需添加路由，请联系后端开发人员进行联合调试
 */
export const asyncRoutes = [
  {
    path: '/userManager',
    redirect: '/userManager/users',
    meta: { title: '用户管理', icon: 'user', roles: ['admin'] },
    component: Layout,
    children: [
      {
        path: '/userManager/users',
        name: 'Users',
        component: () => import('@/views/usermanager/peopleManager'),
        meta: { title: '人员管理', icon: 'peoples' }
      },
      {
        path: '/userManager/permissions',
        name: 'Permissions',
        component: () => import('@/views/usermanager/permissionManager'),
        meta: { title: '权限管理', icon: 'tab' }
      }
    ]
  },
  {
    path: '/resourcesManager',
    redirect: '/resourcesManager/trainings',
    meta: { title: '资源管理', icon: 'el-icon-s-management', roles: ['admin'] },
    component: Layout,
    children: [
      {
        path: '/resourcesManager/trainings',
        name: 'Trainings',
        // component: () => import('@/views/manager/peopleManager'),
        meta: { title: '培养环节', icon: 'el-icon-reading' }
      },
      {
        path: '/academic/seminar',
        name: 'seminar',
        component: () => import('@/views/academic/seminar'),
        meta: { title: '研讨会记录', icon: 'el-icon-notebook-1' }
      },
      {
        path: '/resourcesManager/achievement',
        name: 'Achievement',
        // component: () => import('@/views/manager/permissionManager'),
        meta: { title: '学术成果', icon: 'el-icon-medal' }
      },
      {
        path: '/resourcesManager/studyMaterials',
        name: 'StudyMaterials',
        // component: () => import('@/views/manager/permissionManager'),
        meta: { title: '学习资料', icon: 'el-icon-notebook-2' }
      },
      {
        path: '/resourcesManager/managerFiles',
        name: 'ManagerFiles',
        // component: () => import('@/views/manager/permissionManager'),
        meta: { title: '实验室管理', icon: 'el-icon-s-data' }
      },
      {
        path: '/resourcesManager/research',
        name: 'Research',
        // component: () => import('@/views/manager/permissionManager'),
        meta: { title: '科研项目', icon: 'el-icon-cpu' }
      },
      {
        path: '/resourcesManager/teaching',
        name: 'Teaching',
        // component: () => import('@/views/manager/permissionManager'),
        meta: { title: '课程教学', icon: 'el-icon-s-grid' }
      }
    ]
  },
  {
    path: '',
    component: Layout,
    redirect: 'project',
    children: [{
      path: 'project',
      name: 'Project',
      component: () => import('@/views/index/normal/normalIndex'),
      meta: { title: '项目管理', icon: 'el-icon-s-unfold' }
    }]
  },
  {
    path: '',
    component: Layout,
    redirect: 'information',
    children: [{
      path: 'information',
      name: 'Information',
      component: () => import('@/views/index/normal/normalIndex'),
      meta: { title: '公告管理', icon: 'el-icon-message-solid' }
    }]
  },
  {
    path: 'external-link',
    component: Layout,
    children: [
      {
        path: 'http://changhe160.github.io/',
        meta: { title: '关于我', icon: 'link', roles: ['admin', 'editor', 'teacher', 'student', 'guess'] }
      }
    ]
  },

  // 404 page must be placed at the end !!!
  { path: '*', redirect: '/404', hidden: true }
]

const createRouter = () => new Router({
  // mode: 'history', // require service support
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

export default router
