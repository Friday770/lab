<template>
  <div ref="normalIndex" class="dashboard-container">
    <!-- 下载进度条 -->
    <el-dialog
      title="加载/下载进度"
      :visible.sync="downloadProgressDialogVisible"
    >
      <el-alert
        v-if="downloadProgress < 100"
        show-icon
        title="正在加载/下载中，请耐心等待..."
        type="info"
      />
      <el-progress v-if="downloadProgress < 100" :percentage="downloadProgress" color="#409eff" />
      <el-alert
        v-if="downloadProgress === 100"
        show-icon
        title="下载完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress v-if="downloadProgress === 100" :percentage="downloadProgress" color="#9ACD32" />
    </el-dialog>
    <el-dialog
      :fullscreen="false"
      :visible.sync="literViewDialogVisible"
      custom-class="customWidth"
    >
      <PDFViewer :url="tmpLiterPDFUrl" />
    </el-dialog>

    <div v-show="appMainWidth <= 780">
      <el-carousel :key="loadComplete" indicator-position="outside" style="width: 100%;">
        <el-carousel-item v-for="(photosImgURL, index) of photosImgURLs" :key="index">
          <el-image
            style="width: 100%; height: 100%"
            :src="photosImgURL"
            :preview-src-list="photosImgURLs"
            fit="cover"
          />
        </el-carousel-item>
      </el-carousel>
      <el-divider content-position="left"> <span class="main-divider"> 通知公告 </span> </el-divider>
      <div style="margin-top: 20px;">
        <el-row :gutter="20" style="width: 100%;min-width:300px;">
          <el-col :span="24">
            <el-tabs v-model="activeName1" type="border-card">
              <el-tab-pane v-for="item in notificationType" :key="item.id" :label="item.namezh" :name="item.name">
                <el-table v-if="notifications.length !== 0" v-loading="nameLoading" :show-header="false" :data="notifications[item.id-1].list" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                  <el-table-column prop="notice" :show-overflow-tooltip="true">
                    <template slot-scope="scope">
                      <router-link :to="getRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                    </template>
                  </el-table-column>
                  <el-table-column prop="aid" :show-overflow-tooltip="true" width="70%">
                    <template slot-scope="scope">
                      <span v-if="$store.getters.uidToUser[scope.row.aid]!==undefined">{{ $store.getters.uidToUser[scope.row.aid].name }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="type" width="100%">
                    <template slot-scope="scope">
                      <span>{{ scope.row.date.split(' ')[0] }}</span>
                    </template>
                  </el-table-column>
                  <template slot="append">
                    <router-link :to="{path:'/notification/information', query:{activity: moreQuery[item.id-1]}}" style="color: #006699; font-size: 12px; margin-left: 10px;line-height: 30px">更多>></router-link>
                  </template>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </el-col>
        </el-row>
      </div>
      <el-divider content-position="left"> <span class="main-divider"> 公共模块 </span> </el-divider>
      <div style="margin-top: 20px;">
        <el-row :gutter="20">
          <el-col style="width: 100%;min-width: 300px;">
            <el-tabs v-model="activeName2" type="border-card">
              <el-tab-pane label="公开讨论" name="first">
                <el-table v-loading="nameLoading" :show-header="false" :data="chatRoomList" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                  <el-table-column :show-overflow-tooltip="true">
                    <template slot-scope="scope">
                      <router-link :to="getChatRoomRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                    </template>
                  </el-table-column>
                  <el-table-column prop="uid" :show-overflow-tooltip="true" width="70%">
                    <template slot-scope="scope">
                      <span v-if="$store.getters.uidToUser[scope.row.uid]!==undefined">{{ $store.getters.uidToUser[scope.row.uid].name }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="type" width="100%">
                    <template slot-scope="scope">
                      <span>{{ scope.row.date.split(' ')[0] }}</span>
                    </template>
                  </el-table-column>
                  <template slot="append">
                    <router-link :to="{path:'/chatRoom/menu', query:{activity: '1'}}" style="color: #006699; font-size: 12px; margin-left: 10px;line-height: 30px">更多>></router-link>
                  </template>
                </el-table>
              </el-tab-pane>
              <el-tab-pane label="知识分享" name="forth">
                <el-table v-loading="nameLoading" :show-header="false" :data="paperList" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                  <el-table-column :show-overflow-tooltip="true">
                    <template slot-scope="scope">
                      <el-button v-if="scope.row.fid !== '' && scope.row.fid !== undefined && scope.row.fid !== null" circle icon="el-icon-document" type="text" size="mini" @click="handleView(scope.row)">
                        {{ scope.row.title }}
                      </el-button>
                      <el-button v-else circle icon="el-icon-document" type="text" size="mini" disabled>
                        {{ scope.row.title }}
                      </el-button>
                    </template>
                  </el-table-column>
                  <el-table-column width="30%">
                    <template slot-scope="scope">
                      <img v-if="scope.$index === 0" :src="newGif">
                      <img v-if="scope.$index === 1 || scope.$index === 2" :src="hotGif">
                    </template>
                  </el-table-column>
                  <el-table-column width="70%">
                    <template slot-scope="scope">
                      <span v-if="uidToUser[scope.row.uid]">{{ uidToUser[scope.row.uid].name }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column width="100%">
                    <template slot-scope="scope">
                      <span v-if="!(scope.row.uploadTime===null)">{{ scope.row.uploadTime.split(' ')[0] }}</span>
                      <span v-else> 未上传文件 </span>
                    </template>
                  </el-table-column>
                  <template slot="append">
                    <router-link :to="{path:'/document/literature', query:{activity: '1'}}" style="color: #006699; font-size: 12px; margin-left: 18px;line-height: 30px">更多>></router-link>
                  </template>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </el-col>
          <el-col v-if="university === 'CUG'" style="width: 100%;min-width: 300px;">
            <el-divider content-position="left"> <span class="main-divider"> 友情链接 </span> </el-divider>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.cug.edu.cn/')">学校官网</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://au.cug.edu.cn/')">学院官网</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://wuhua.cug.edu.cn/')">研究所官网</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://graduate.cug.edu.cn/')">研究生院</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://cw.cug.edu.cn/')">财务处</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://jwc.cug.edu.cn/')">教务处</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://202.114.207.241:3307/#/login')">会议室预约</el-button>
          </el-col>
          <el-col v-if="university === 'AUST'" style="width: 100%;min-width: 300px;">
            <el-divider content-position="left"> <span class="main-divider"> 友情链接 </span> </el-divider>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.aust.edu.cn/')">学校官网</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://ai.aust.edu.cn/')">学院官网</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://yjsc.aust.edu.cn/')">研究生院</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://cwc.aust.edu.cn/')">财务处</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://jwc.aust.edu.cn/')">教务处</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://xxgk.aust.edu.cn/')">信息公开</el-button>
          </el-col>
          <el-col v-if="university === 'CUG'" style="width: 100%;min-width: 300px;">
            <el-divider content-position="left"> <span class="main-divider"> 常用链接 </span> </el-divider>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://sfrz.cug.edu.cn/tpass/login')">校园统一身份认证</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://pay.cug.edu.cn/xysf/')">校园统一支付平台</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://nap.cug.edu.cn/')">校园网认证计费系统</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://www.lib.cug.edu.cn/')">图书馆</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://scholar.chongbuluo.com/')">学术搜索</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://search.chongbuluo.com/')">快速搜索</el-button>
          </el-col>
          <el-col v-if="university === 'AUST'" style="width: 100%;min-width: 300px;">
            <el-divider content-position="left"> <span class="main-divider"> 常用链接 </span> </el-divider>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://service.aust.edu.cn/')">网上综合服务大厅</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://lib.aust.edu.cn/')">图书馆</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://scholar.chongbuluo.com/')">学术搜索</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://search.chongbuluo.com/')">快速搜索</el-button>
            <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.letpub.com.cn/')">影响因子查询</el-button>
          </el-col>
        </el-row>
      </div>
    </div>
    <div v-show="appMainWidth <= 1600 && appMainWidth > 780">
      <el-container>
        <el-main style="border: 1px solid #eee;width: 70%;">
          <el-carousel :key="loadComplete" indicator-position="outside" style="width: 100%;">
            <el-carousel-item v-for="(photosImgURL, index) of photosImgURLs" :key="index">
              <el-image
                style="width: 100%; height: 100%"
                :src="photosImgURL"
                :preview-src-list="photosImgURLs"
                fit="cover"
              />
            </el-carousel-item>
          </el-carousel>
          <el-divider content-position="left"> <span class="main-divider"> 通知公告 </span> </el-divider>
          <div style="margin-top: 20px;">
            <el-row :gutter="20" style="width: 100%">
              <el-col style="width: 100%">
                <el-tabs v-model="activeName1" type="border-card">
                  <el-tab-pane v-for="item in notificationType" :key="item.id" :label="item.namezh" :name="item.name">
                    <el-table v-if="notifications.length !== 0" v-loading="nameLoading" :show-header="false" :data="notifications[item.id-1].list" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                      <el-table-column prop="notice" :show-overflow-tooltip="true">
                        <template slot-scope="scope">
                          <router-link :to="getRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                        </template>
                      </el-table-column>
                      <el-table-column prop="aid" :show-overflow-tooltip="true" width="70%">
                        <template slot-scope="scope">
                          <span v-if="$store.getters.uidToUser[scope.row.aid]!==undefined">{{ $store.getters.uidToUser[scope.row.aid].name }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="type" width="100%">
                        <template slot-scope="scope">
                          <span>{{ scope.row.date.split(' ')[0] }}</span>
                        </template>
                      </el-table-column>
                      <template slot="append">
                        <router-link :to="{path:'/notification/information', query:{activity: moreQuery[item.id-1]}}" style="color: #006699; font-size: 12px; margin-left: 10px;line-height: 30px">更多>></router-link>
                      </template>
                    </el-table>
                  </el-tab-pane>
                </el-tabs>
              </el-col>
            </el-row>
          </div>
          <el-divider content-position="left"> <span class="main-divider"> 公共模块 </span> </el-divider>
          <div style="margin-top: 20px;">
            <el-row :gutter="20" style="width: 100%">
              <el-col style="width: 100%">
                <el-tabs v-model="activeName2" type="border-card">
                  <el-tab-pane label="公开讨论" name="first">
                    <el-table v-loading="nameLoading" :show-header="false" :data="chatRoomList" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                      <el-table-column :show-overflow-tooltip="true">
                        <template slot-scope="scope">
                          <router-link :to="getChatRoomRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                        </template>
                      </el-table-column>
                      <el-table-column prop="uid" :show-overflow-tooltip="true" width="70%">
                        <template slot-scope="scope">
                          <span v-if="$store.getters.uidToUser[scope.row.uid]!==undefined">{{ $store.getters.uidToUser[scope.row.uid].name }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="type" width="100%">
                        <template slot-scope="scope">
                          <span>{{ scope.row.date.split(' ')[0] }}</span>
                        </template>
                      </el-table-column>
                      <template slot="append">
                        <router-link :to="{path:'/chatRoom/menu', query:{activity: '1'}}" style="color: #006699; font-size: 12px; margin-left: 10px;line-height: 30px">更多>></router-link>
                      </template>
                    </el-table>
                  </el-tab-pane>
                  <el-tab-pane label="知识分享" name="forth">
                    <el-table v-loading="nameLoading" :show-header="false" :data="paperList" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                      <el-table-column :show-overflow-tooltip="true">
                        <template slot-scope="scope">
                          <el-button v-if="scope.row.fid !== '' && scope.row.fid !== undefined && scope.row.fid !== null" circle icon="el-icon-document" type="text" size="mini" @click="handleView(scope.row)">
                            {{ scope.row.title }}
                          </el-button>
                          <el-button v-else circle icon="el-icon-document" type="text" size="mini" disabled>
                            {{ scope.row.title }}
                          </el-button>
                        </template>
                      </el-table-column>
                      <el-table-column width="30%">
                        <template slot-scope="scope">
                          <img v-if="scope.$index === 0" :src="newGif">
                          <img v-if="scope.$index === 1 || scope.$index === 2" :src="hotGif">
                        </template>
                      </el-table-column>
                      <el-table-column width="70%">
                        <template slot-scope="scope">
                          <span v-if="uidToUser[scope.row.uid]">{{ uidToUser[scope.row.uid].name }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column width="100%">
                        <template slot-scope="scope">
                          <span v-if="!(scope.row.uploadTime===null)">{{ scope.row.uploadTime.split(' ')[0] }}</span>
                          <span v-else> 未上传文件 </span>
                        </template>
                      </el-table-column>
                      <template slot="append">
                        <router-link :to="{path:'/document/literature', query:{activity: '1'}}" style="color: #006699; font-size: 12px; margin-left: 18px;line-height: 30px">更多>></router-link>
                      </template>
                    </el-table>
                  </el-tab-pane>
                </el-tabs>
              </el-col>
              <el-col v-if="university === 'CUG'" style="width: 100%">
                <el-divider content-position="left"> <span class="main-divider"> 友情链接 </span> </el-divider>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.cug.edu.cn/')">学校官网</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://au.cug.edu.cn/')">学院官网</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://wuhua.cug.edu.cn/')">研究所官网</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://graduate.cug.edu.cn/')">研究生院</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://cw.cug.edu.cn/')">财务处</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://jwc.cug.edu.cn/')">教务处</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://202.114.207.241:3307/#/login')">会议室预约</el-button>
              </el-col>
              <el-col v-if="university === 'AUST'" style="width: 100%">
                <el-divider content-position="left"> <span class="main-divider"> 友情链接 </span> </el-divider>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.aust.edu.cn/')">学校官网</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://ai.aust.edu.cn/')">学院官网</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://yjsc.aust.edu.cn/')">研究生院</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://cwc.aust.edu.cn/')">财务处</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://jwc.aust.edu.cn/')">教务处</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://xxgk.aust.edu.cn/')">信息公开</el-button>
              </el-col>
              <el-col v-if="university === 'CUG'" style="width: 100%">
                <el-divider content-position="left"> <span class="main-divider"> 常用链接 </span> </el-divider>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://sfrz.cug.edu.cn/tpass/login')">校园统一身份认证</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://pay.cug.edu.cn/xysf/')">校园统一支付平台</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://nap.cug.edu.cn/')">校园网认证计费系统</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://www.lib.cug.edu.cn/')">图书馆</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://scholar.chongbuluo.com/')">学术搜索</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://search.chongbuluo.com/')">快速搜索</el-button>
              </el-col>
              <el-col v-if="university === 'AUST'" style="width: 100%">
                <el-divider content-position="left"> <span class="main-divider"> 常用链接 </span> </el-divider>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://service.aust.edu.cn/')">网上综合服务大厅</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://lib.aust.edu.cn/')">图书馆</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://scholar.chongbuluo.com/')">学术搜索</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://search.chongbuluo.com/')">快速搜索</el-button>
                <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.letpub.com.cn/')">影响因子查询</el-button>
              </el-col>
            </el-row>
          </div>
        </el-main>
        <el-aside style="min-width: 300px;border: 1px solid #eee;width: 30%;">
          <SelfInformation ref="chartMiddle" chart-id="chartMiddle" :user="activeUser" />
        </el-aside>
      </el-container>
    </div>
    <div v-show="appMainWidth > 1600 ">
      <table cellspacing="0" cellpadding="0" width="1100" align="center">
        <tbody>
          <el-container>
            <el-main style="min-width: 850px;border: 1px solid #eee;">
              <el-carousel :key="loadComplete" indicator-position="outside" type="card" style="width: 100%;">
                <el-carousel-item v-for="(photoURL, index) of photosImgURLs" :key="index">
                  <el-image
                    style="width: 100%; height: 100%"
                    :src="photoURL"
                    :preview-src-list="photosImgURLs"
                    fit="cover"
                  />
                </el-carousel-item>
              </el-carousel>
              <el-divider content-position="left"> <span class="main-divider"> 通知公告 </span> </el-divider>
              <div style="margin-top: 20px;">
                <el-row :gutter="20" style="width: 100%">
                  <el-col style="width: 50%">
                    <el-card class="sub-card">
                      <div style="float: left;width: 100%;">
                        <el-table v-if="notifications.length !== 0" v-loading="nameLoading" :data="notifications[0].list" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                          <el-table-column prop="title" :show-overflow-tooltip="true" label="学习交流">
                            <template slot="header">
                              <span class="block_title"> 学习交流 </span>
                            </template>
                            <template slot-scope="scope">
                              <router-link :to="getRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                            </template>
                          </el-table-column>
                          <el-table-column prop="aid" :show-overflow-tooltip="true" width="70%">
                            <template slot-scope="scope">
                              <span v-if="$store.getters.uidToUser[scope.row.aid]!==undefined">{{ $store.getters.uidToUser[scope.row.aid].name }}</span>
                            </template>
                          </el-table-column>
                          <el-table-column prop="type" width="100%">
                            <template slot="header">
                              <router-link :to="{path:'/notification/information', query:{activity: '1'}}" style="color: #006699; font-size: 12px; margin-left: 10px;">更多>></router-link>
                            </template>
                            <template slot-scope="scope">
                              <span>{{ scope.row.date.split(' ')[0] }}</span>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col style="width: 50%">
                    <el-card class="sub-card">
                      <div style="float: left;width: 100%;">
                        <el-table v-if="notifications.length !== 0" v-loading="nameLoading" :data="notifications[1].list" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                          <el-table-column prop="title" :show-overflow-tooltip="true" label="论文动态">
                            <template slot="header">
                              <span class="block_title"> 论文动态 </span>
                            </template>
                            <template slot-scope="scope">
                              <router-link :to="getRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                            </template>
                          </el-table-column>
                          <el-table-column prop="aid" :show-overflow-tooltip="true" width="70%">
                            <template slot-scope="scope">
                              <span v-if="$store.getters.uidToUser[scope.row.aid]!==undefined">{{ $store.getters.uidToUser[scope.row.aid].name }}</span>
                            </template>
                          </el-table-column>
                          <el-table-column prop="type" width="100%">
                            <template slot="header">
                              <router-link :to="{path:'/notification/information', query:{activity: '2'}}" style="color: #006699; font-size: 12px; margin-left: 10px;">更多>></router-link>
                            </template>
                            <template slot-scope="scope">
                              <span>{{ scope.row.date.split(' ')[0] }}</span>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </el-card>
                  </el-col>
                </el-row>
                <el-row :gutter="20" style="width: 100%">
                  <el-col style="width: 50%">
                    <el-card class="sub-card">
                      <div style="float: left;width: 100%;">
                        <el-table v-if="notifications.length !== 0" v-loading="nameLoading" :data="notifications[2].list" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                          <el-table-column prop="title" :show-overflow-tooltip="true" label="体育团建">
                            <template slot="header">
                              <span class="block_title"> 体育团建 </span>
                            </template>
                            <template slot-scope="scope">
                              <router-link :to="getRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                            </template>
                          </el-table-column>
                          <el-table-column prop="aid" :show-overflow-tooltip="true" width="70%">
                            <template slot-scope="scope">
                              <span v-if="$store.getters.uidToUser[scope.row.aid]!==undefined">{{ $store.getters.uidToUser[scope.row.aid].name }}</span>
                            </template>
                          </el-table-column>
                          <el-table-column prop="type" width="100%">
                            <template slot="header">
                              <router-link :to="{path:'/notification/information', query:{activity: '3'}}" style="color: #006699; font-size: 12px; margin-left: 10px;">更多>></router-link>
                            </template>
                            <template slot-scope="scope">
                              <span>{{ scope.row.date.split(' ')[0] }}</span>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col style="width: 50%">
                    <el-card class="sub-card">
                      <div style="float: left;width: 100%;">
                        <el-table v-if="notifications.length !== 0" v-loading="nameLoading" :data="notifications[3].list" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                          <el-table-column prop="title" :show-overflow-tooltip="true" label="其他动态">
                            <template slot="header">
                              <span class="block_title"> 其他动态 </span>
                            </template>
                            <template slot-scope="scope">
                              <router-link :to="getRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                            </template>
                          </el-table-column>
                          <el-table-column prop="aid" :show-overflow-tooltip="true" width="70%">
                            <template slot-scope="scope">
                              <span v-if="$store.getters.uidToUser[scope.row.aid]!==undefined">{{ $store.getters.uidToUser[scope.row.aid].name }}</span>
                            </template>
                          </el-table-column>
                          <el-table-column prop="type" width="100%">
                            <template slot="header">
                              <router-link :to="{path:'/notification/information', query:{activity: '4'}}" style="color: #006699; font-size: 12px; margin-left: 10px;">更多>></router-link>
                            </template>
                            <template slot-scope="scope">
                              <span>{{ scope.row.date.split(' ')[0] }}</span>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </el-card>
                  </el-col>
                </el-row>
              </div>
              <el-divider content-position="left"> <span class="main-divider"> 公共模块 </span> </el-divider>
              <div style="margin-top: 20px;">
                <el-row :gutter="20">
                  <el-col style="width: 50%">
                    <el-card class="sub-card">
                      <div style="float: left;width: 100%;">
                        <el-table v-loading="nameLoading" :data="chatRoomList" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                          <el-table-column prop="title" :show-overflow-tooltip="true" label="公开讨论">
                            <template slot="header">
                              <span class="block_title"> 公开讨论 </span>
                            </template>
                            <template slot-scope="scope">
                              <router-link :to="getChatRoomRouterLink(scope.row)" style="color: #006699"> {{ scope.row.title }} </router-link>
                            </template>
                          </el-table-column>
                          <el-table-column prop="uid" :show-overflow-tooltip="true" width="70%">
                            <template slot-scope="scope">
                              <span v-if="$store.getters.uidToUser[scope.row.uid]!==undefined">{{ $store.getters.uidToUser[scope.row.uid].name }}</span>
                            </template>
                          </el-table-column>
                          <el-table-column prop="type" width="100%">
                            <template slot="header">
                              <router-link :to="{path:'/chatRoom/menu', query:{activity: '1'}}" style="color: #006699; font-size: 12px; margin-left: 10px;">更多>></router-link>
                            </template>
                            <template slot-scope="scope">
                              <span>{{ scope.row.date.split(' ')[0] }}</span>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col style="width: 50%">
                    <el-card class="sub-card">
                      <div style="float: left;width: 100%;">
                        <el-table v-loading="nameLoading" :data="paperList" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
                          <el-table-column prop="title" :show-overflow-tooltip="true" label="知识分享">
                            <template slot="header">
                              <span class="block_title"> 知识分享 </span>
                            </template>
                            <template slot-scope="scope">
                              <el-button v-if="scope.row.fid !== '' && scope.row.fid !== undefined && scope.row.fid !== null" circle icon="el-icon-document" type="text" size="mini" @click="handleView(scope.row)">
                                {{ scope.row.title }}
                              </el-button>
                              <el-button v-else circle icon="el-icon-document" type="text" size="mini" disabled>
                                {{ scope.row.title }}
                              </el-button>
                            </template>
                          </el-table-column>
                          <el-table-column width="30%">
                            <template slot-scope="scope">
                              <img v-if="scope.$index === 0" :src="newGif">
                              <img v-if="scope.$index === 1 || scope.$index === 2" :src="hotGif">
                            </template>
                          </el-table-column>
                          <el-table-column width="70%">
                            <template slot-scope="scope">
                              <span v-if="uidToUser[scope.row.uid]">{{ uidToUser[scope.row.uid].name }}</span>
                            </template>
                          </el-table-column>
                          <el-table-column width="100%">
                            <template slot="header">
                              <router-link :to="{path:'/document/literature', query:{activity: '1'}}" style="color: #006699; font-size: 12px; margin-left: 18px;">更多>></router-link>
                            </template>
                            <template slot-scope="scope">
                              <span v-if="!(scope.row.uploadTime===null)">{{ scope.row.uploadTime.split(' ')[0] }}</span>
                              <span v-else> 未上传文件 </span>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </el-card>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col v-if="university === 'CUG'" style="width: 50%">
                    <el-divider content-position="left"> <span class="main-divider"> 友情链接 </span> </el-divider>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.cug.edu.cn/')">学校官网</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://au.cug.edu.cn/')">学院官网</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://wuhua.cug.edu.cn/')">研究所官网</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://graduate.cug.edu.cn/')">研究生院</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://cw.cug.edu.cn/')">财务处</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://jwc.cug.edu.cn/')">教务处</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://202.114.207.241:3307/#/login')">会议室预约</el-button>
                  </el-col>
                  <el-col v-if="university === 'AUST'" style="width: 50%">
                    <el-divider content-position="left"> <span class="main-divider"> 友情链接 </span> </el-divider>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.aust.edu.cn/')">学校官网</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://ai.aust.edu.cn/')">学院官网</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://yjsc.aust.edu.cn/')">研究生院</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://cwc.aust.edu.cn/')">财务处</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://jwc.aust.edu.cn/')">教务处</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://xxgk.aust.edu.cn/')">信息公开</el-button>
                  </el-col>
                  <el-col v-if="university === 'CUG'" style="width: 50%">
                    <el-divider content-position="left"> <span class="main-divider"> 常用链接 </span> </el-divider>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://sfrz.cug.edu.cn/tpass/login')">校园统一身份认证</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://pay.cug.edu.cn/xysf/')">校园统一支付平台</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://nap.cug.edu.cn/')">校园网认证计费系统</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('http://www.lib.cug.edu.cn/')">图书馆</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://scholar.chongbuluo.com/')">学术搜索</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://search.chongbuluo.com/')">快速搜索</el-button>
                  </el-col>
                  <el-col v-if="university === 'AUST'" style="width: 50%">
                    <el-divider content-position="left"> <span class="main-divider"> 常用链接 </span> </el-divider>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://service.aust.edu.cn/')">网上综合服务大厅</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://lib.aust.edu.cn/')">图书馆</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://scholar.chongbuluo.com/')">学术搜索</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://search.chongbuluo.com/')">快速搜索</el-button>
                    <el-button icon="el-icon-arrow-right" type="text" @click="linkImg('https://www.letpub.com.cn/')">影响因子查询</el-button>
                  </el-col>
                </el-row>
              </div>
            </el-main>
            <el-aside style="min-width: 300px;border: 1px solid #eee;">
              <SelfInformation ref="chartLarge" chart-id="chartLarge" :user="activeUser" />
            </el-aside>
          </el-container>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>

import { mapGetters } from 'vuex'
import PDFViewer from '@/views/public/PDFViewer'
import SelfInformation from '@/views/index/normal/components/selfInformation'
import store from '@/store'
import { getPublishedTitle } from '@/api/notification'
import { downloadFileByIDs, downloadFileCheckByIDs, getUploadTask } from '@/api/upload'
import { getDocumentByPageCondition } from '@/api/document'
import hotGif from '@/assets/other_images/hot.gif'
import newGif from '@/assets/other_images/new.gif'
import { getChatRoomMenuByPage, getChatRoomMenu } from '@/api/chatRoomMenu'
import { getTeamTrains } from '@/api/training'
import { getPhotosByAlbumID } from '@/api/photoAlbum'
import { getActivityType } from '@/api/activities'
import { fetchImage } from '@/api/image'

const ActivityType = {
  1: { tag_type: 'danger', namezh: '学术动态' },
  2: { tag_type: 'success', namezh: '体育动态' },
  3: { tag_type: 'warning', namezh: '团建动态' },
  4: { tag_type: 'info', namezh: '其他动态' }
}

export default {
  name: 'NormalIndex',
  components: { PDFViewer, SelfInformation },
  data() {
    return {
      loadComplete: 0,
      university: process.env.VUE_APP_UNIVERSITY,
      downloadProgress: 0,
      downloadProgressDialogVisible: false,
      activeUser: {},
      activeName1: 'academic',
      activeName2: 'first',
      moreQuery: ['1', '2', '3', '4'],
      screenWidth: 1920,
      appMainWidth: 1800,
      asideWidth: 200,
      hotGif: hotGif,
      newGif: newGif,
      uidToUser: [],
      notificationType: [],
      tempNotifications: [],
      notifications: [],
      notification: { 'id': 0, 'list': [] },
      table2: 0,
      printKeyVisible: false,
      literViewDialogVisible: false,
      tmpLiterPDFUrl: '',
      ActivityType,
      selectedColor: '#FF0000',
      seminarData: [],
      selectSeminarCondition: {
        uid: '',
        date: '',
        date2: ''
      },
      nameLoading: true,
      userCondition: {
        name: ''
      },
      taskdate: [],
      uploadTask: false,
      taskList: [],
      paperList: [],
      chatRoomList: [],
      chatRoomAllList: [],
      trainList: [],
      dataTable: [],
      photosImgURLs: [],
      monthResultData: [],
      questionnaireData: {},
      questionnaireResultData: {},
      questionnaireForm: {},
      tempBlobUrl: '',
      questionnaireVisible: false
    }
  },
  computed: {
    ...mapGetters([
      'name',
      'roles'
    ])
  },
  watch: {
    loadComplete: {
      handler: function(newval, oldval) {
        console.log('loadComplete:', newval)
      },
      immediate: true
    },
    '$store.state.app.appMainWidth': {
      handler: function(newval, oldval) {
        this.appMainWidth = newval
        this.asideWidth = newval * 0.2
        if (this.appMainWidth <= 1600 && this.appMainWidth > 780) {
          this.$nextTick(() => {
            if (this.$refs.chartMiddle.myChart) {
              this.$refs.chartMiddle.myChart.resize()
            }
          })
        } else if (this.appMainWidth > 1600) {
          this.$nextTick(() => {
            if (this.$refs.chartLarge.myChart) {
              this.$refs.chartLarge.myChart.resize()
            }
          })
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.appMainWidth = this.$refs.normalIndex.offsetWidth
    })
    this.initialize()
  },
  methods: {
    test() {
      console.log(this.questionnaireForm)
    },
    async initialize() {
      const loading = this.$loading({
        lock: true,
        text: 'Loading',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
      this.getActiveUser()
      await this.getUsers()
      await this.handleSelect()
      await this.getUploadTaskFunction()
      await this.getPaperList()
      await this.getNotifications()
      await this.getChatRoom()
      await this.getTeamTrain()
      await this.getPhotos()
      this.$nextTick(() => {
        this.$forceUpdate()
      })
      loading.close()
    },
    getActiveUser() {
      this.activeUser.id = this.$store.getters.id
      this.activeUser.name = this.$store.getters.name
      this.activeUser.username = this.$store.getters.username
      this.activeUser.avatar = this.$store.getters.avatar
      this.activeUser.roleszh = this.$store.getters.roleszh
      this.activeUser.admissionYear = this.$store.getters.admissionYear
      this.activeUser.printKey = this.$store.getters.printKey
      this.activeUser.dingtalkId = this.$store.getters.dingtalkId
    },
    async getNotificationType() {
      await getActivityType().then((res) => {
        this.notificationType = res.data
      })
    },
    async getNotifications() {
      await this.getNotificationType()
      for (let i = 0; i < this.notificationType.length; i++) {
        this.notification = {
          'id': this.notificationType[i].id,
          'list': []
        }
        var conditionData = {
          condition: {
            tid: this.notificationType[i].id
          },
          currentPage: 1,
          pageSize: 5
        }
        await getPublishedTitle(conditionData).then(res => {
          this.notification.list = res.data.rows
          for (let i = 0; i < this.notification.list.length; i++) {
            // eslint-disable-next-line eqeqeq
            if (this.id === this.notification.list[i].id) {
              this.notification.list[i].color = this.selectedColor
            } else {
              this.notification.list[i].color = this.normalColor
            }
          }
        }).finally(() => {
        })
        this.tempNotifications.push(this.notification)
      }
      this.notifications = JSON.parse(JSON.stringify(this.tempNotifications))
    },
    async loadImage(url) {
      try {
        console.log('url:', url)
        if (url.includes('null')) {
          this.tempBlobUrl = ''
          return
        }
        await fetchImage(url).then((res) => {
          this.tempBlobUrl = URL.createObjectURL(res.data)
        })
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error)
      }
    },
    async getPhotos() {
      await getPhotosByAlbumID(1).then((res) => {
        this.photosImgURLs = []
        for (let i = 0; i < res.data.length; i++) {
          console.log('res.data[i].imgURL:', res.data[i].imgURL)
          this.loadImage(res.data[i].imgURL).then(() => {
            this.$set(this.photosImgURLs, i, this.tempBlobUrl)
            console.log('this.photosImgURLs:', this.photosImgURLs)
            this.loadComplete += 1
          })
        }
      })
    },
    async getChatRoom() {
      const conditionData = {
        currentPage: 1,
        pageSize: 5,
        condition: {}
      }
      const conditionData2 = {
      }
      getChatRoomMenuByPage(conditionData).then((res) => {
        this.chatRoomList = res.data.rows
      })
      getChatRoomMenu(conditionData2).then((res) => {
        this.chatRoomAllList = res.data
      })
    },
    async getTeamTrain() {
      const dataToSend = {}
      dataToSend.currentPage = 1
      dataToSend.pageSize = 5
      getTeamTrains(dataToSend).then(res => {
        this.trainList = res.data.rows
      })
    },
    async getPaperList() {
      const conditionData = {
        currentPage: 1,
        pageSize: 5,
        condition: {
          alogic: '1',
          tlogic: '1'
        }
      }
      getDocumentByPageCondition(conditionData).then((res) => {
        this.paperList = res.data.rows
      })
    },
    getRouterLink(data) {
      return '/notification/information/' + data.id
    },
    getChatRoomRouterLink(data) {
      return '/chatRoom/public?indexData=' + data.id
    },
    handleView(row) {
      this.tmpLiterPDFUrl = ''
      downloadFileCheckByIDs([row.fid]).then((response1) => {
        this.downloadProgressDialogVisible = true
        downloadFileByIDs(response1.data, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((response2) => {
          this.tmpLiterPDFUrl = this.getObjectURL(response2.data)
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.literViewDialogVisible = true
            this.downloadProgress = 0
          }, 1000)
        }).catch(() => {})
      })
    },
    handleTrainView(row) {
      this.tmpLiterPDFUrl = ''
      downloadFileCheckByIDs([row.last]).then((response1) => {
        downloadFileByIDs(response1.data, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((response2) => {
          this.tmpLiterPDFUrl = this.getObjectURL(response2.data)
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.literViewDialogVisible = true
            this.downloadProgress = 0
          }, 1000)
        }).catch(() => {})
      })
    },
    getPrintKey() {
      this.$confirm('打印机密钥是与打印机链接的唯一凭证，请勿泄露给他人，一旦泄露，我们无法保证您的财产安全', '风险提示', {
        confirmButtonText: '我已知晓',
        cancelButtonText: '暂不获取',
        type: 'warning',
        center: true
      }).then(() => {
        this.printKeyVisible = true
      })
    },
    linkImg(url) {
      window.open(url, '_blank')
    },
    getUsers() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.uidToUser = store.getters.uidToUser
          this.nameLoading = false
        }).catch(() => {})
      } else {
        this.uidToUser = store.getters.uidToUser
        this.nameLoading = false
      }
    },
    isThisWeek(date) {
      const currentDate = new Date()
      if (currentDate > date.end) {
        return 1
      } else if (currentDate >= date.start && currentDate <= date.end) {
        return 2
      } else {
        return 3
      }
    },
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
      const h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
      const m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
      const s = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()
      return Y + M + D + h + m + s
    },
    getMonday(type, dates) {
      var now = new Date()
      var nowTime = now.getTime()
      var day = now.getDay()
      var longTime = 24 * 60 * 60 * 1000
      var n = longTime * 7 * (dates || 0)
      var dd
      if (type === 's') {
        dd = nowTime - (day - 1) * longTime + n
      }
      if (type === 'e') {
        dd = nowTime + (7 - day) * longTime + n
      }
      dd = new Date(dd)
      var y = dd.getFullYear()
      var m = dd.getMonth() + 1
      var d = dd.getDate()
      m = m < 10 ? '0' + m : m
      d = d < 10 ? '0' + d : d
      day = y + '-' + m + '-' + d
      return day
    },
    getUploadTaskFunction() {
      getUploadTask(5).then((response) => {
        this.taskList = response.data
      })
    },
    handleSelect() {
      const start = this.getMonday('s', 0)
      const end = this.getMonday('e', 0)
      this.selectSeminarCondition.uid = ''
      this.selectSeminarCondition.date = ''
      this.selectSeminarCondition.date2 = ''
      const conditionData = {
        'seminarCondition': this.selectSeminarCondition
      }
      setTimeout(() => {
        this.$store.dispatch('seminar/getSeminar', conditionData).then(() => {
          if (this.$store.state.seminar.seminarInfo.rows === null) {
            this.$store.state.seminar.seminarInfo.rows = []
          }
          this.seminarData = this.$store.state.seminar.seminarInfo
          this.seminarData = this.seminarData.filter(item => (item.date >= start && item.date <= end))
        }).catch(() => {
        })
      }, 230)
    },
    getObjectURL(file) {
      let url = null
      if (window.createObjectURL !== undefined) { // basic
        url = window.createObjectURL(file)
      } else if (window.webkitURL !== undefined) { // webkit or chrome
        try {
          url = window.webkitURL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      } else if (window.URL !== undefined) { // mozilla(firefox)
        try {
          url = window.URL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      }
      return url
    },
    onSubmit() {
      // this.questionnaireForm
      // const data = {
      //   'keyword': '2023春季学期问卷提交情况',
      //   'param': store.getters.id,
      //   'detail': JSON.stringify(this.questionnaireForm)
      // }
      // saveUserDefine(data).then((res) => {
      //   this.questionnaireVisible = false
      // })
    }
  }
}
</script>

<style lang="scss" scoped>

  .big-card {
    min-width: 950px;
  }

  .main-divider {
    font-size: 16px;
    font-weight: bold;
    border: 1px dotted #303133;
    color: #303133;
  }
  .sub-card {
    min-width: 400px;
    height: 186px
  }

  .block_title{
    border-bottom: rgb(144,147,153) solid;
    color: rgb(50,68,102);
    font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif;
    font-size: 14px;
    display: inline-block;
    text-align: left;
    font-weight: bold
  }
  a{
    color: #7ac804;
  }

  ::v-deep .el-card__body{
    padding: 10px;
  }

  .el-carousel{
    padding-left: 10px;
    width: 100%;
    overflow:hidden;
    ::v-deep .el-carousel__container {
      height: 300px;
    }

    ::v-deep .el-carousel__button {
        background-color: rgba(0, 0, 0, 0.2);
    }
    ::v-deep .is-active .el-carousel__button {
        background: #3f8ec8;
    }
  }
  ::v-deep .customWidth {
    min-width: 800px !important;
  }
  .el-card:hover{
    /* cursor:pointer; */
    box-shadow: 0 1px 10px rgba(0, 0, 0, .4);
    border-color: #ccc;
    transition: all .2s ease-in-out;
  }

   ::v-deep .el-table--small th, .el-table--small td { padding:0px 0px 0px 0px; height:20px; }

  .dashboard {
    &-container {
      margin: 15px;
    }
    &-text {
      font-size: 14px;
      line-height: 20px;
    }
  }

  .text {
    font-size: 14px;
  }

  .item {
    margin-bottom: 18px;
  }

  .clearfix:before,
  .clearfix:after {
    display: table;
    content: "";
  }
  .clearfix:after {
    clear: both
  }

  .box-card {
    width: 480px;
  }
  .el-row {
    margin-bottom: 20px;
    &:last-child {
      margin-bottom: 0;
    }
  }
  .row-bg {
    padding: 10px 0;
    background-color: #f9fafc;
  }

  .el-carousel__item h3 {
    color: #475669;
    font-size: 14px;
    opacity: 0.75;
    line-height: 300px;
    margin: 0;
  }
</style>
