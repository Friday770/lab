<template>
  <div v-if="university === 'CUG'" class="login-container-cug">
    <el-dialog
      title="身份选择"
      :visible.sync="roledialogVisible"
      width="25%"
      center
    >
      <div>
        <el-button v-for="role in this.$store.getters.roleId" :key="role" type="primary" @click="afterRoleSelection(role)">{{ roleMap[role] }}</el-button>
      </div>
    </el-dialog>
    <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form" auto-complete="on" label-position="left">
      <div class="loginDIV">
        <div class="title-container">
          <h3 class="title" style="margin-bottom: 10px">中国地质大学（武汉）自动化学院</h3>
          <h3 class="title">智能优化与学习实验室管理系统</h3>
        </div>
        <div class="tips">
          <!--        <span style="margin-right:190px;">没有账号？<a href="/register" text-decoration="underline">注册账号</a></span>-->
          <span style="alignment: left;">▲公网访问地址：<a style="text-decoration: underline" href="https://iollab.aust.edu.cn">https://iollab.aust.edu.cn</a></span>
        </div>
        <el-form-item class="form-item-container" prop="username">
          <span class="svg-container">
            <svg-icon icon-class="user" />
          </span>
          <el-input
            ref="username"
            v-model="loginForm.username"
            placeholder="学号/工号"
            name="username"
            type="text"
            tabindex="1"
            style="width: 85%"
            auto-complete="on"
          />
        </el-form-item>

        <el-form-item class="form-item-container" prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
          <el-input
            :key="passwordType"
            ref="password"
            v-model="loginForm.password"
            :type="passwordType"
            placeholder="密码"
            name="password"
            tabindex="2"
            auto-complete="on"
            style="width: 85%"
            @keyup.enter.native="handleLogin"
          />
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
          </span>
        </el-form-item>
        <el-form-item class="form-item-container" prop="captcha">
          <el-row>
            <el-col :span="16">
              <span class="svg-container">
                <svg-icon icon-class="example" />
              </span>
              <el-input
                ref="captcha"
                v-model="loginForm.captcha"
                placeholder="验证码"
                name="captcha"
                tabindex="3"
                style="width: 75%"
                auto-complete="on"
                @keyup.enter.native="handleLogin"
              />
            </el-col>
            <el-col class="verify-code" :span="8"><el-image :src="verifyImg" style="cursor: pointer" @click.native="getVerifyCode" /></el-col>
          </el-row>
        </el-form-item>
        <el-button :loading="loading" type="primary" plain style="width:100%;margin-top:10px;margin-bottom:30px;" @click.native.prevent="handleLogin">登录</el-button>
        <div class="tips">
          <!--        <span style="margin-right:190px;">没有账号？<a href="/register" text-decoration="underline">注册账号</a></span>-->
          <!--          <span style="alignment: left;">没有账号？<a style="text-decoration: underline" @click="contactAdmin">注册账号</a> 或 <a style="text-decoration: underline;color: greenyellow" @click="guestLogin">访客登录</a></span><br>-->
        </div>
      </div>
    </el-form>
    <div class="bottom-content">
      <p>&copy; 2024 China University of Geosciences (Wuhan), School of Automation, Intelligent Optimization and Learning Laboratory. All rights reserved.</p>
      <p>
        <a href="https://beian.miit.gov.cn/" target="_blank" style="text-decoration: underline;">赣ICP备2024036828号-1</a>
        &copy; 2022-2025 中国地质大学（武汉）自动化学院智能优化与学习实验室 版权所有.
      </p>
    </div>
  </div>
  <div v-else-if="university === 'AUST'" class="login-container-aust">
    <el-dialog
      class="select-role-dialog"
      title="身份选择"
      :visible.sync="roledialogVisible"
      center
    >
      <div style="text-align: center">
        <el-button class="select-role-button" style="width: 100%" v-for="role in this.$store.getters.roleId" :key="role" type="primary" @click="afterRoleSelection(role)">{{ roleMap[role] }}</el-button>
      </div>
    </el-dialog>
    <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form" auto-complete="on" label-position="left">
      <div class="loginDIV">
        <div class="title-container">
          <h3 class="title" style="margin-bottom: 10px">安徽理工大学 人工智能学院</h3>
          <h3 class="title">智能优化与学习实验室管理系统</h3>
        </div>
        <el-form-item class="form-item-container" prop="username">
          <span class="svg-container">
            <svg-icon icon-class="user" />
          </span>
          <el-input
            ref="username"
            v-model="loginForm.username"
            placeholder="学号/工号"
            name="username"
            type="text"
            tabindex="1"
            style="width: 85%"
            auto-complete="on"
          />
        </el-form-item>

        <el-form-item class="form-item-container" prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
          <el-input
            :key="passwordType"
            ref="password"
            v-model="loginForm.password"
            :type="passwordType"
            placeholder="密码"
            name="password"
            tabindex="2"
            auto-complete="on"
            style="width: 85%"
            @keyup.enter.native="handleLogin"
          />
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
          </span>
        </el-form-item>
        <el-form-item class="form-item-container" prop="captcha">
          <!--          <el-row style="height: 50px !important;">-->
          <el-row>
            <el-col :span="16">
              <span class="svg-container">
                <svg-icon icon-class="example" />
              </span>
              <el-input
                ref="captcha"
                v-model="loginForm.captcha"
                placeholder="验证码"
                name="captcha"
                tabindex="3"
                style="width: 75%"
                auto-complete="on"
                @keyup.enter.native="handleLogin"
              />
            </el-col>
            <el-col class="verify-code" :span="8"><el-image :src="verifyImg" style="cursor: pointer" @click.native="getVerifyCode" /></el-col>
          </el-row>
        </el-form-item>
        <el-button :loading="loading" type="primary" plain style="width:100%;margin-top:10px;margin-bottom:30px;" @click.native.prevent="handleLogin">登录</el-button>
        <div class="tips">
          <!--          <span style="alignment: left;">没有账号？<a style="text-decoration: underline" @click="contactAdmin">注册账号</a> 或 <a style="text-decoration: underline;color: greenyellow" @click="guestLogin">访客登录</a></span>-->
        </div>
      </div>
    </el-form>
    <div class="bottom-content">
      <a href="https://beian.miit.gov.cn/" target="_blank" style="text-decoration: underline;">赣ICP备2024036828号-1</a>
      <p>
        &copy; 2022-2025 安徽理工大学人工智能学院智能优化与学习实验室 版权所有.
      </p>
    </div>
  </div>
</template>

<script>
import { getAllRoles, getCaptcha } from '@/api/user'

export default {
  name: 'Login',
  data() {
    return {
      // university: 'AUST',
      university: process.env.VUE_APP_UNIVERSITY,
      roledialogVisible: false,
      updatingFlag: false,
      updatedFlag: false,
      verifyImg: '',
      roleMap: {},
      roleMapEng: {},
      loginForm: {
        username: '',
        password: '',
        captcha: ''
      },
      loginRules: {
        username: [{ required: true, message: '请输入学号/工号', trigger: 'blur' }, { min: 5, max: 12, message: '输入格式有误' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
        captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
      },
      loading: false,
      passwordType: 'password',
      redirect: undefined
    }
  },
  watch: {
    $route: {
      handler: function(route) {
        this.redirect = route.query && route.query.redirect
      },
      immediate: true
    }
  },
  mounted() {
    getAllRoles().then((res) => {
      localStorage.setItem('RoleMap', res.data)
      for (let i = 0; i < res.data.length; i++) {
        this.roleMap[res.data[i].id] = res.data[i].namezh
        this.roleMapEng[res.data[i].id] = res.data[i].name
      }
      console.log(this.roleMap)
    })
    if (this.updatingFlag) {
      this.systemUpdating()
    }
    if (this.updatedFlag) {
      this.systemUpdated()
    }
    this.getVerifyCode()
  },
  methods: {
    afterRoleSelection(role) {
      localStorage.setItem('selectedRole', role)
      localStorage.setItem('selectedRoleName', this.roleMapEng[role])
      localStorage.setItem('selectedRoleNamezh', this.roleMap[role])
      this.$router.push({ path: this.redirect || '/' })
    },
    systemUpdating() {
      this.$confirm('系统不停机升级中，您可以进行操作，但我们不能保证系统的稳定', '系统升级', {
        confirmButtonText: '确定',
        type: 'warning',
        center: true
      }).then(() => {})
    },
    systemUpdated() {
      this.$confirm('系统升级完成，版本更新至V1.2.7，上线了培养环节功能，请大家积极测试<br> ',

        // '1. 增加新功能：<span style="color: red"><strong>研讨会记录</strong></span>，现在可以通过IOMS对研讨会进行调整与记录 <br> ' +
        // '2. 增加新功能：<span style="color: red"><strong>文献资料</strong></span>，现在可以通过文献资料管理所阅读的文献 <br> ' +
        // '3. 增加新功能：<span style="color: red"><strong>演示报告</strong></span>，现在可以将相关演示报告存放至此 <br> ' +
        // '4. 增加新功能：<span style="color: red"><strong>邮件系统</strong></span>，在特定的时机会收到来自IOMS的邮件 <br> ' +
        // '5. 功能的优化：<span style="color: red"><strong>两周小结</strong></span>，优化了在线阅读两周小结的体验 <br> ' +
        // '6. BUG的修复：修复了token无法过期的bug <br> ' +
        // '<br><span style="color: coral;font-weight: bold;font-size: 18px">实验室管理系统需要大家的共同维护<span>',
        // '系统更新完成', {
        {
          dangerouslyUseHTMLString: true,
          confirmButtonText: '确定',
          type: 'success'
        }).then(() => {})
    },
    getVerifyCode() {
      getCaptcha().then(res => {
        const fileReader = new FileReader()
        fileReader.readAsDataURL(res.data)
        fileReader.onload = e => {
          this.verifyImg = e.target.result
        }
      })
    },
    contactAdmin() {
      this.$router.replace('/register')
    },
    showPwd() {
      if (this.passwordType === 'password') {
        this.passwordType = ''
      } else {
        this.passwordType = 'password'
      }
      this.$nextTick(() => {
        this.$refs.password.focus()
      })
    },
    guestLogin() {
      this.loginForm.username = 'Guest'
      this.loginForm.password = 'Guest123456'
      // this.handleLogin()
      // this.$router.push({ path: '/' })
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          setTimeout(() => {
            this.$store.dispatch('user/login', this.loginForm).then(() => {
              if (this.$store.getters.roleId.length > 1) {
                this.roledialogVisible = true
              } else {
                localStorage.setItem('selectedRole', this.$store.getters.roleId[0])
                localStorage.setItem('selectedRoleName', this.roleMapEng[this.$store.getters.roleId[0]])
                localStorage.setItem('selectedRoleNamezh', this.roleMap[this.$store.getters.roleId[0]])
                this.$router.push({ path: this.redirect || '/' })
              }
            }).catch(() => {
              this.getVerifyCode()
            }).finally(() => {
              this.loading = false
            })
          }, 200)
        } else {
          console.log('error submit!!')
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss">
/* 修复input 背景不协调 和光标变色 */
/* Detail see https://github.com/PanJiaChen/vue-element-admin/pull/927 */

$bg:#283443;
$light_gray:#fff;
$cursor: #fff;

@supports (-webkit-mask: none) and (not (cater-color: $cursor)) {
  .login-container .el-input input {
    color: $cursor;
  }
}

/* reset element-ui css */
.login-container-cug {
  .el-input {
    display: inline-block;
    height: 50px;
    input {
      background: transparent;
      border: 0px;
      -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 5px 12px 15px;
      color: $light_gray;
      height: 50px;
      caret-color: $cursor;
      &:-webkit-autofill {
        box-shadow: 0 0 0px 1000px $bg inset !important;
        -webkit-text-fill-color: $cursor !important;
      }
    }
  }
  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    color: #454545;
  }
}
.login-container-aust {
  .el-input {
    display: inline-block;
    height: 50px;
    input {
      background: transparent;
      border: 0px;
      -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 5px 12px 15px;
      color: $light_gray;
      height: 50px;
      caret-color: $cursor;
      &:-webkit-autofill {
        box-shadow: 0 0 0px 1000px $bg inset !important;
        -webkit-text-fill-color: $cursor !important;
      }
    }
  }
  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    color: #454545;
  }
}
</style>

<style lang="scss" scoped>
$bg:#2d3a4b;
$dark_gray:#889aa4;
$light_gray:#eee;

.form-item-container {
  height: 52.34px !important
}
.login-container-cug {
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: #001528;
  min-height: 100%;
  width: 100%;
  @media screen and (min-width: 700px) {
    background: url(~@/assets/Login_images/CUG7.jpg);
    background-size: cover;
    background-position-x: center;
    background-position-y: center;
    -webkit-background-size: cover;
  }
  @media screen and (max-width: 700px) {
    background: #9ca3af;
  }
  background: url(~@/assets/Login_images/CUG7.jpg);
  overflow: hidden;
  .login-form {
    //box-shadow: inset 0 0 0 3000px rgba(255,255,255,0.3);
    //backdrop-filter: saturate(180%) blur(20px);
    position: relative;
    width: 520px;       // 定义表单宽度
    max-width: 100%;    // 确保在小屏幕上不会超出屏幕宽度
    padding: 0 35px;    // 设置水平填充，移除了垂直填充的百分比值
    margin: auto;       // 自动外边距实现居中
    overflow: hidden;   // 防止内容溢出
  }

  .loginDIV {
    width: 100%;
    padding: 40px 30px 10px 30px;
    border-radius: 20px;
    box-shadow: inset 0 0 0 3000px rgba(255,255,255,0.2);

    backdrop-filter: saturate(100%) blur(100px);
  }

  .tips {
    font-size: 14px;
    color: #fff;
    margin-bottom: 10px;

    span {
      &:first-of-type {
        margin-right: 16px;
      }
    }
  }

  .svg-container {
    padding: 6px 5px 6px 15px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
  }

  .title-container {
    position: relative;

    .title {
      font-size: 26px;
      //color: $light_gray;
      color: #eaffea;
      margin: 0 auto 40px auto;
      text-align: center;
      font-weight: bold;
    }
    .form-tip {
      color: $dark_gray;
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 7px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }
}
.login-container-aust {
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: #001528;
  min-height: 100%;
  width: 100%;
  min-width: 360px;
  @media screen and (min-width: 700px) {
    background: url(~@/assets/Login_images/AUST3.jpg);
    background-size: cover;
    background-position-x: center;
    background-position-y: center;
    -webkit-background-size: cover;
  }
  @media screen and (max-width: 700px) {
    background: #6e6e80;
    padding-top: 0px;
  }
  overflow: hidden;

  .login-form {
    //box-shadow: inset 0 0 0 3000px rgba(255,255,255,0.3);
    //backdrop-filter: saturate(180%) blur(20px);
    position: relative;
    width: 520px;       // 定义表单宽度
    max-width: 100%;    // 确保在小屏幕上不会超出屏幕宽度
    margin: auto;       // 自动外边距实现居中
    overflow: hidden;   // 防止内容溢出
    @media screen and (min-width: 700px) {
      padding: 0 35px;
    }
    @media screen and (max-width: 700px) {
      padding: 0 0 0 0;    // 设置水平填充，移除了垂直填充的百分比值
    }
  }

  .loginDIV {
    width: 100%;
    padding: 40px 30px 10px 30px;
    @media screen and (min-width: 700px) {
      border-radius: 20px;
      box-shadow: inset 0 0 0 3000px rgba(255, 255, 255, 0.2);
      backdrop-filter: saturate(100%) blur(100px);
    }
  }

  .tips {
    font-size: 14px;
    color: #fff;
    margin-bottom: 10px;

    span {
      &:first-of-type {
        margin-right: 16px;
      }
    }
  }

  .svg-container {
    padding: 6px 5px 6px 15px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
  }

  .title-container {
    position: relative;

    @media screen and (min-width: 700px) {
      .title {
        font-size: 26px;
        //color: $light_gray;
        color: #eaffea;
        margin: 0 auto 40px auto;
        text-align: center;
        font-weight: bold;
      }
    }
    @media screen and (max-width: 700px) {
      .title {
        font-size: 20px;
        //color: $light_gray;
        color: #eaffea;
        margin: 0 auto 40px auto;
        text-align: center;
        font-weight: bold;
      }
    }
    .form-tip {
      color: $dark_gray;
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 7px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }

  .verify-code {
    height: 52.34px !important;
    text-align: right;
  }

  .bottom-content {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    min-width: 360px;
    padding: 10px;
    text-align: center;
    //font-weight: bold;
    @media screen and (min-width: 700px) {
      font-size: 18px;
      color: #000000;
      font-weight: bold;
    }
    @media screen and (max-width: 700px) {
      font-size: 14px;
      color: #FFFFFF;
    }
  }

  .select-role-dialog {
    text-align: center;
    margin: auto;
    padding: 0 0 0 0;
    @media screen and (min-width: 700px) {
      width: 50%;
    }
    @media screen and (max-width: 700px) {
      width: 100%;
    }
  }

  .select-role-button {
    margin: 0 0 20px 0;
  }
}

</style>

<style>
  html {
    /*-webkit-filter: grayscale(100%);*/
    /*filter: grayscale(100%);*/
  }
  .el-message-box {
    width: 550px
  }
</style>
