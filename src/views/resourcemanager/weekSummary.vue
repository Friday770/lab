<template>
  <div class="search">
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
    <!-- 上传进度条 -->
    <el-dialog
      title="上传进度"
      :visible.sync="uploadProgressDialogVisible"
    >
      <el-alert
        v-if="uploadProgress < 100"
        show-icon
        title="正在上传中，请耐心等待..."
        type="info"
      />
      <el-progress v-if="uploadProgress < 100" :percentage="uploadProgress" color="#409eff" />
      <el-alert
        v-if="uploadProgress === 100"
        show-icon
        title="上传完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress v-if="uploadProgress === 100" :percentage="uploadProgress" color="#9ACD32" />
    </el-dialog>
    <!-- 上传文件对话框 -->
    <el-dialog title="上传两周小结" :visible.sync="uploadVisible" width="500px" center>
      <span>
        <el-upload
          ref="upload"
          class="upload"
          action="none"
          :limit="1"
          :auto-upload="false"
          :on-change="checkType"
          :on-exceed="exceed"
          :on-remove="handleFileRemove"
          :file-list="fileList"
          accept=".pdf"
          drag
        >
          <i class="el-icon-upload" />
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <div slot="tip" class="el-upload__tip">请上传.pdf格式文件，且不超过20MB</div>
        </el-upload>
      </span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="uploadVisible = false">取消上传</el-button>
        <el-button type="primary" @click="uploadFileFunction">确定上传</el-button>
      </span>
    </el-dialog>

    <!-- 更新文件对话框 -->
    <el-dialog title="更新两周小结" :visible.sync="updateVisible" width="500px" center>
      <span>
        <el-upload
          ref="update"
          class="upload"
          action="none"
          :limit="1"
          :auto-upload="false"
          :on-change="checkType"
          :on-exceed="exceed"
          :on-remove="handleFileRemove"
          :file-list="fileList"
          accept=".pdf"
          drag
        >
          <i class="el-icon-upload" />
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <div slot="tip" class="el-upload__tip">请上传.pdf格式文件，且不超过20MB</div>
        </el-upload>
      </span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="updateVisible = false">取消上传</el-button>
        <el-button type="primary" @click="updateFileFunction">确定上传</el-button>
      </span>
    </el-dialog>

    <!-- 统计对话框 -->
    <el-dialog title="本学期两周小结提交统计" :visible.sync="statisticsVisible" width="750px" center>
      <!-- <el-tabs v-if="teacherLists.length !== 0" :value="this.$store.state.user.roles.includes('admin')?teacherLists[0].id:(this.$store.state.user.roles.includes('doctor')||this.$store.state.user.roles.includes('master')?this.$store.state.user.supervisor:this.$store.state.user.name)">-->
      <el-tabs v-if="teacherLists.length !== 0">
        <el-tab-pane v-for="(teacher, index) in teacherLists" :key="index" :label="teacher.username + teacher.name + '组'" :name="teacher.name">
          <el-table :id="nameIndex(index)" ref="statisticsTable" :data="statisticsData[teacher.name]" height="500">
            <el-table-column align="center" prop="name" width="100" sortable label="姓名" />
            <el-table-column align="center" prop="normal" width="200" sortable label="正常" />
            <el-table-column align="center" prop="late" width="200" sortable label="迟交" />
            <el-table-column align="center" prop="noCommitted" width="200" sortable label="缺交" />
          </el-table>
          <div style="text-align: right; margin: 0">
            <el-button @click="statisticsVisible = false">关闭</el-button>
            <el-button type="primary" @click="printStatistics(teacher.name, index)">导出本页至Excel</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <!-- 编辑讨论/评论/回复表单 -->
    <el-dialog title="编辑讨论/评论/回复" :visible.sync="editCommentFlag">
      <el-form ref="editCommentFormRef" :model="editCommentForm" label-width="80px">
        <el-form-item label="编辑内容" prop="title">
          <el-input v-model="editCommentForm.content" autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="editCommentFlag = false">取 消</el-button>
        <el-button type="primary" @click="edit()">确 定</el-button>
      </div>
    </el-dialog>

    <!-- 评阅栏 -->
    <!-- <el-dialog :fullscreen="true" :visible.sync="drawerVisible">
      <div style="text-align: right; margin: 0">
        <PDFViewer ref="childMyPdf" :url="objUrl" />
      </div>
    </el-dialog> -->
    <el-drawer :visible.sync="drawerVisible" size="100%" direction="ttb">
      <el-container>
        <el-aside v-loading="pdfLoading" width="300px" style="padding: 10px;">
          <el-row v-if="!getCommentFlag">
            <el-col :span="24">
              <div>
                <el-table
                  :data="[{id: 0}]"
                  size="mini"
                  :row-style="{height: '40px'}"
                  :cell-style="{padding: '0'}"
                >
                  <el-table-column label="切换导师组" align="center" :show-overflow-tooltip="true">
                    <el-button-group>
                      <el-button v-for="(item, index) in studentLists" :key="item.id" :value="item.id" :type="getButtonGroupType(item, index)" style="padding: 5px 10px 5px 10px;" size="mini" @click="selectTeacher(index)">{{ item.teacher.name }}</el-button>
                    </el-button-group>
                  </el-table-column>
                </el-table>
              </div>
              <el-col :span="16">
                <el-table
                  :data="uploadTaskList"
                  size="mini"
                  :row-style="{height: '30px'}"
                  :cell-style="{padding: '0'}"
                >
                  <el-table-column prop="title" label="任务" align="center" :show-overflow-tooltip="true">
                    <template slot-scope="scope">
                      <el-button v-if="scope.row.id === selectedUploadTask.id" type="success" style="padding: 3px 8px 3px 8px;" @click="handleSelectTask(scope.row)">
                        <span style="font-size: 10px;">{{ getTimePart(scope.row.start, scope.row.end) }}</span>
                      </el-button>
                      <el-button v-else style="padding: 3px 8px 3px 8px;" @click="handleSelectTask(scope.row)">
                        <span style="font-size: 10px;">{{ getTimePart(scope.row.start, scope.row.end) }}</span>
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-col>
              <el-col :span="8">
                <el-table
                  :data="studentLists[selectedTeacherIndex] ? studentLists[selectedTeacherIndex].student : []"
                  size="mini"
                  :row-style="{height: '30px'}"
                  :cell-style="{padding: '0'}"
                >
                  <el-table-column prop="title" label="学生" align="center" :show-overflow-tooltip="true">
                    <template slot-scope="scope">
                      <el-button v-if="scope.row.id === selectedUid" type="primary" style="padding: 3px 8px 3px 8px;" @click="handleSelectUid(scope.row.id)">
                        <span style="font-size: 10px;">{{ scope.row.name }}</span>
                      </el-button>
                      <el-button v-else style="padding: 3px 8px 3px 8px;" @click="handleSelectUid(scope.row.id)">
                        <span style="font-size: 10px;">{{ scope.row.name }}</span>
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-col>
            </el-col>
          </el-row>
          <el-row v-if="getCommentFlag">
            <el-col :span="24">
              <div>
                <el-table
                  :data="[{id: 0}]"
                  size="mini"
                  :row-style="{height: '40px'}"
                  :cell-style="{padding: '0'}"
                />
              </div>
              <el-col :span="24">
                <el-table
                  :data="uploadTaskList"
                  size="mini"
                  :row-style="{height: '30px'}"
                  :cell-style="{padding: '0'}"
                >
                  <el-table-column prop="title" label="任务" align="center" :show-overflow-tooltip="true">
                    <template slot-scope="scope">
                      <el-button v-if="scope.row.id === selectedUploadTask.id" type="success" style="padding: 3px 8px 3px 8px;" @click="handleSelectTask(scope.row)">
                        <span style="font-size: 10px;">{{ getTimePart(scope.row.start, scope.row.end) }}</span>
                      </el-button>
                      <el-button v-else style="padding: 3px 8px 3px 8px;" @click="handleSelectTask(scope.row)">
                        <span style="font-size: 10px;">{{ getTimePart(scope.row.start, scope.row.end) }}</span>
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-col>
            </el-col>
          </el-row>
        </el-aside>
        <el-main style="padding: 10px; ">
          <PDFViewer ref="childMyPdf" :url="objUrl" />
          <el-row>
            <el-col :span="12">
              <el-card style="height: 400px; overflow-y: auto" :body-style="{ paddingTop: '5px' }">
                <template>
                  <el-tabs value="first">
                    <el-tab-pane label="评阅内容" name="first" style="line-height: 40px; font-size: 14px;" align="left">
                      <!-- <span>
                        {{  }}
                      </span> -->
                      <!-- <el-row :gutter="20">
                        <el-col :span="12"><div class="grid-content bg-purple">
                          <el-tag type="success">文件编号</el-tag>
                          <el-divider direction="vertical" />
                          <span>
                        {{ commentFileInfo?commentFileInfo.id:'' }}
                      </span>
                        </div></el-col>
                        <el-col :span="12"><div class="grid-content bg-purple">
                          <el-tag type="success">上传来源</el-tag>
                          <el-divider direction="vertical" />
                          <span>
                        {{ commentFileInfo?commentFileInfo.uidzh:'' }}
                      </span>
                        </div></el-col>
                      </el-row>
                      <el-row :gutter="20">
                        <el-col :span="24"><div class="grid-content bg-purple">
                          <el-tag type="success">文件类别</el-tag>
                          <el-divider direction="vertical" />
                          <span>
                        <el-tag :type="fileTypeOptions.tag_type">{{ commentFileInfo?commentFileInfo.type:'' }}</el-tag>
                      </span>
                        </div></el-col>
                      </el-row>
                      <el-row :gutter="20">
                        <el-col :span="24"><div class="grid-content bg-purple">
                          <el-tag type="success">上传时间</el-tag>
                          <el-divider direction="vertical" />
                          <span>
                        {{ commentFileInfo?commentFileInfo.uploadTime:'' }}
                      </span>
                        </div></el-col>
                      </el-row>
                      <el-row :gutter="20">
                        <el-col :span="24"><div class="grid-content bg-purple">
                          <el-tag type="success">文件名称</el-tag>
                          <el-divider direction="vertical" />
                          <span>
                        {{ commentFileInfo?commentFileInfo.fileName:'' }}
                      </span>
                        </div></el-col>
                      </el-row> -->
                      <el-row :gutter="20">
                        <el-col :span="24"><div class="grid-content bg-purple">
                          <el-collapse v-for="items in (getAllNote(commentFileInfo.note)).split('|')" :key="items" accordion>
                            <el-collapse-item v-if="items.split('：', 2)[1] === ' ' || items.split('：', 2)[1] === ''">
                              <template slot="title">
                                {{ items.split('：', 2)[0] }}
                              </template>
                              <div> 该导师暂未评阅 </div>
                            </el-collapse-item>
                            <el-collapse-item v-else>
                              <template slot="title">
                                {{ items.split('：', 2)[0] }}
                                <el-divider direction="vertical" />
                                <el-tag
                                  type="success"
                                  effect="plain"
                                  size="mini"
                                >
                                  {{ '已评阅' }}
                                </el-tag>
                              </template>
                              <div>{{ items.split('：', 2)[1] }}</div>
                            </el-collapse-item>
                          </el-collapse>

                        </div></el-col>
                      </el-row>
                    </el-tab-pane>
                  </el-tabs>
                </template>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card style="height: 400px" :body-style="{ paddingTop: '5px' }">
                <el-tabs v-if="!getCommentFlag" value="first">
                  <el-tab-pane label="输入评阅内容" name="first">
                    <el-input ref="noteInput" v-model="inputNote" :placeholder="(commentFileInfo?getInputNote(commentFileInfo.note):'')?getInputNote(commentFileInfo.note):'请输入内容'" type="textarea" rows="12" />
                    <br><br>
                    <div align="center">
                      <el-row :gutter="24">
                        <el-col :span="8">
                          <el-checkbox v-model="emailChecked" style="margin-top: 5px">发送邮件</el-checkbox>
                        </el-col>
                        <el-col :span="8">
                          <el-button type="danger" size="mini" icon="el-icon-delete" @click="handleCommenetDeleteButton">重置</el-button>
                        </el-col>
                        <el-col :span="8">
                          <el-popover
                            v-model="commentPopoverVisible"
                            placement="bottom"
                            title="提示"
                            width="300"
                            trigger="manual"
                            content="内容为空，请输入内容。"
                            transition="el-fade-in-linear"
                          >
                            <el-button slot="reference" size="mini" type="primary" icon="el-icon-edit-outline" @click="handleCommenetButton">确定</el-button>
                          </el-popover>
                        </el-col>
                      </el-row>
                    </div>
                  </el-tab-pane>
                  <el-tab-pane label="讨论&回复" name="second">
                    <!-- ############################################################### -->
                    <div style="letter-spacing: 0px; padding-bottom: 0px;">
                      <div class="content">
                        <el-timeline style="padding: 0%;">
                          <!-- 一级评论 -->
                          <!-- <div > -->
                          <div style="font-size: 12px; margin-right: -20px;" class="block">
                            <div v-for="(item, index) in currentComments" :key="index" :timestamp="item.date" placement="top" style="padding: 0;" class="first">
                              <div class="first-content">
                                <el-container>
                                  <el-main style="padding: 0">
                                    <el-row>
                                      <el-col :span="12">
                                        <!-- 一级评论用户昵称 -->
                                        <h3 v-if="item.anonymity" class="first-username">{{ item.anonymityName + '(匿名)' }}</h3>
                                        <h3 v-else class="first-username">{{ toUserName(item.uid) }}</h3>
                                        <!-- 一级评论发布时间 -->
                                        <span class="first-time">{{ item.date }}</span>
                                      </el-col>
                                      <el-col :span="12">
                                        <div
                                          class="first-right"
                                        >
                                          <el-button-group>
                                            <el-button v-if="isAuthor(item.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="danger" icon="el-icon-delete" @click="comment_delete(item, '父级')" />
                                            <el-button v-else style="padding: 5px 10px 5px 10px;" size="mini" type="danger" icon="el-icon-delete" disabled />
                                            <el-button v-if="isAuthor(item.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" @click="comment_edit(item, '父级')" />
                                            <el-button v-else style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" disabled />
                                            <el-button style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-chat-square" @click="comment_input(item)">
                                              <!-- <span style="font-size: 12px; margin: 0;">{{ item.sons.length }}</span> -->
                                            </el-button>
                                            <!-- <el-button v-if="item.sons !== undefined && (item.sons).length > 0 && !item.listShow" style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-arrow-down" @click="comment_show(item)" />
                                            <el-button v-if="item.sons !== undefined && (item.sons).length > 0 && item.listShow" style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-arrow-up" @click="comment_show(item)" /> -->
                                          </el-button-group>
                                        </div>
                                      </el-col>
                                    </el-row>
                                  </el-main>
                                </el-container>
                                <!-- 一级评论评论内容 -->
                                <p style="height: auto; margin-bottom: 0px;">
                                  <!-- <el-tooltip placement="top">
                                    <div slot="content" style="max-width: 500px; line-height: 1.5;">
                                      {{ item.visibleList === undefined ? '' : toNameList(item.visibleList) }}
                                    </div>
                                    <el-tag v-if="item.visibleList !== undefined && toNameList(item.visibleList) === '全部可见'" size="small" effect="light" :hit="true" :disable-transitions="true" type="success"><i class="el-icon-circle-check" /> 全部可见</el-tag>
                                    <el-tag v-else-if="item.visibleList === undefined" size="small" effect="light" :hit="true" :disable-transitions="true" type="info"><i class="el-icon-loading" /> 数据缓冲</el-tag>
                                    <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="danger"><i class="el-icon-remove-outline" /> 指定可见</el-tag>
                                  </el-tooltip>
                                  <el-tag v-if="item.tid" size="small" effect="light" :hit="true" :disable-transitions="true"> {{ menu.find(menu_item => menu_item.id === item.tid) ? menu.find(menu_item => menu_item.id === item.tid).type : '' }}</el-tag>
                                  <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="info"> 话题未分组</el-tag> -->
                                  <!-- <el-tag v-if="!item.state" size="small" effect="light" :hit="true" :disable-transitions="true"><i class="el-icon-remove-outline" /> 进行中</el-tag> -->
                                  <!-- <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="success"><i class="el-icon-circle-check" /> 已完成</el-tag> -->
                                </p>
                                <div style="padding-bottom: 5px">
                                  <span style="height: auto;" class="first-comment">
                                    {{ item.content }}
                                  </span>
                                </div>
                                <!-- 回复一级评论 -->
                                <el-collapse-transition>
                                  <div v-if="item.replyDisplay">
                                    <el-input
                                      ref="input"
                                      v-model="childComments"
                                      type="text"
                                      style="width: 95%;"
                                      placeholder="请输入评论内容 . . ."
                                      @keyup.enter="reply_submit(item, '父级', index)"
                                      @blur="lose(item)"
                                    >
                                      <!-- <el-checkbox-group slot="prepend" v-model="childCommentsCheckbox">
                                        <el-checkbox label="匿名评论" />
                                      </el-checkbox-group> -->
                                      <el-button slot="append" @click="reply_submit(item, '父级', index)">发表评论</el-button>
                                    </el-input>
                                  </div>
                                </el-collapse-transition>
                                <!-- 次级评论 -->
                                <div class="second">
                                  <ul style="margin-bottom: 0px; margin-left: -45px">
                                    <div v-for="(sons, sons_index) in item.sons" :key="sons_index">
                                      <el-divider class="mydivider" />
                                      <div class="top">
                                        <div class="second-content">
                                          <!-- 次级评论用户昵称 -->
                                          <h3 v-if="sons.anonymity" class="second-username">{{ sons.anonymityName + '(匿名)' }}</h3>
                                          <h3 v-else class="second-username">{{ toUserName(sons.uid) }}</h3>
                                          <div>
                                            <!-- 次级评论评论时间 -->
                                            <span class="second-time">{{ sons.date }}</span>
                                            <!-- 次级评论内容 xxx回复xxx：评论内容-->
                                            <p class="second-comment">
                                              <span v-if="sons.toId !== item.id" class="second-reply">
                                                <span v-if="sons.anonymity" class="to_reply">{{ sons.anonymityName + '(匿名)' }}</span>
                                                <span v-else class="to_reply">{{ toUserName(sons.uid) }}</span>
                                                回复
                                                <!-- <span v-if="item.sons.filter(arr => arr.id === sons.to_id).length > 0" class="to_reply">匿名用户</span> -->
                                                <span class="to_reply">{{ toUserName(sons.toUid) }}</span>：
                                              </span>
                                              {{ sons.content }}
                                            </p>
                                          </div>
                                          <!-- 次级评论评论点赞 -->
                                          <div
                                            class="second-right"
                                          >
                                            <el-button-group>
                                              <el-button v-if="isAuthor(sons.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="danger" icon="el-icon-delete" @click="comment_delete(sons, '子级')" />
                                              <el-button v-else type="danger" style="padding: 5px 10px 5px 10px;" size="mini" icon="el-icon-delete" disabled />
                                              <el-button v-if="isAuthor(sons.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" @click="comment_edit(sons, '子级')" />
                                              <el-button v-else style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" disabled />
                                              <el-button style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-chat-square" @click="comment_input(sons)" />
                                            </el-button-group>
                                          </div>
                                        </div>
                                      </div>
                                      <!-- 回复次级评论 -->
                                      <el-collapse-transition>
                                        <div v-if="sons.replyDisplay">
                                          <el-input
                                            v-model="childComments"
                                            style="left: 18px; padding-bottom: 10px; padding-right: 32px;"
                                            type="text"
                                            placeholder="请输入回复内容 . . ."
                                            @keyup.enter="reply_submit(sons,'子级',index,sons_index)"
                                            @blur="lose(sons)"
                                          >
                                            <!-- <el-checkbox-group slot="prepend" v-model="childCommentsCheckbox">
                                              <el-checkbox label="匿名回复" />
                                            </el-checkbox-group> -->
                                            <el-button slot="append" @click="reply_submit(sons,'子级',index,sons_index)">发表回复</el-button>
                                          </el-input>
                                        </div>
                                      </el-collapse-transition>
                                    </div>
                                  </ul>
                                </div>
                              </div>
                            </div>
                            <!-- 发表评论 -->
                            <div class="head" style="height: auto;">
                              <transition name="el-fade-in-linear">
                                <div v-if="currentComments.length === 0">
                                  <el-input
                                    ref="input"
                                    v-model="firstComments"
                                    type="text"
                                    placeholder="请输入讨论内容 . . ."
                                    style="width: 92%;"
                                    @focus="obtain"
                                    @blur="lose"
                                    @keyup.enter="submit"
                                  >
                                    <!-- <el-checkbox-group slot="prepend" v-model="firstCommentChecklist">
                                      <el-checkbox label="匿名讨论" />
                                      <el-checkbox label="指定可见" />
                                    </el-checkbox-group> -->
                                    <el-button slot="append" @click="submit">发布讨论</el-button>
                                  </el-input>
                                </div>
                              </transition>
                            </div>
                          </div>
                          <!-- </div> -->
                        </el-timeline>
                      </div>
                      <!-- <el-collapse-transition> -->
                      <el-empty v-if="currentComments.length === 0" description="暂无动态" />
                      <!-- </el-collapse-transition> -->
                    </div>
                    <!-- ############################################################### -->
                  </el-tab-pane>
                  <el-tab-pane label="退回" name="third">
                    <div class="block" style="line-height: 30px;">
                      <el-tag type="warning">
                        注意：如需退回当前小结，请在下方<span style="color: brown">输入框</span>内编辑<span style="color: brown">退回原因</span>，点击<span style="color: brown">退回按键</span>后系统会以下方信息为内容自动为其<span style="color: brown">发送邮件</span>。
                      </el-tag>
                      <el-input v-model="returnNote" style="margin-top: 10px; margin-bottom: 10px;" placeholder="请输入退回原因" type="textarea" :autosize="{ minRows: 3, maxRows: 6}" />
                      <el-button slot="reference" type="primary" style="float: right;" size="mini" icon="el-icon-delete" @click="handleReturn">退回</el-button>
                    </div>
                  </el-tab-pane>
                </el-tabs>
                <el-tabs v-if="getCommentFlag" value="first">
                  <el-tab-pane label="评阅内容" name="first">
                    <el-tooltip class="item" effect="dark" content="点击即可复制" placement="top-end">
                      <el-card v-if="commentFileInfo?getAllNote(commentFileInfo.note):false" class="box-card-tiny2" @click.native="handleCopyCard">
                        <div v-for="items in (getAllNote(commentFileInfo.note)).split('|')" :key="items" class="text item">
                          <span style="line-height:22px">
                            {{ items }}
                          </span>
                        </div>
                      </el-card>
                    </el-tooltip>
                    <el-input v-if="!(commentFileInfo?getAllNote(commentFileInfo.note):false)" v-model="inputNote" placeholder="暂无内容" type="textarea" :autosize="{ minRows: 10, maxRows: 10}" disabled />
                  </el-tab-pane>
                  <el-tab-pane label="讨论&回复" name="second">
                    <!-- ############################################################### -->
                    <div style="letter-spacing: 0px; padding-bottom: 0px;">
                      <div class="content">
                        <el-timeline style="padding: 0%;">
                          <!-- 一级评论 -->
                          <!-- <div > -->
                          <div style="font-size: 12px; margin-right: -20px;" class="block">
                            <div v-for="(item, index) in currentComments" :key="index" :timestamp="item.date" placement="top" style="padding: 0;" class="first">
                              <div class="first-content">
                                <el-container>
                                  <el-main style="padding: 0">
                                    <el-row>
                                      <el-col :span="12">
                                        <!-- 一级评论用户昵称 -->
                                        <h3 v-if="item.anonymity" class="first-username">{{ item.anonymityName + '(匿名)' }}</h3>
                                        <h3 v-else class="first-username">{{ toUserName(item.uid) }}</h3>
                                        <!-- 一级评论发布时间 -->
                                        <span class="first-time">{{ item.date }}</span>
                                      </el-col>
                                      <el-col :span="12">
                                        <div
                                          class="first-right"
                                        >
                                          <el-button-group>
                                            <el-button v-if="isAuthor(item.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="danger" icon="el-icon-delete" @click="comment_delete(item, '父级')" />
                                            <el-button v-else style="padding: 5px 10px 5px 10px;" size="mini" type="danger" icon="el-icon-delete" disabled />
                                            <el-button v-if="isAuthor(item.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" @click="comment_edit(item, '父级')" />
                                            <el-button v-else style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" disabled />
                                            <el-button style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-chat-square" @click="comment_input(item)">
                                              <!-- <span style="font-size: 12px; margin: 0;">{{ item.sons.length }}</span> -->
                                            </el-button>
                                            <!-- <el-button v-if="item.sons !== undefined && (item.sons).length > 0 && !item.listShow" style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-arrow-down" @click="comment_show(item)" />
                                            <el-button v-if="item.sons !== undefined && (item.sons).length > 0 && item.listShow" style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-arrow-up" @click="comment_show(item)" /> -->
                                          </el-button-group>
                                        </div>
                                      </el-col>
                                    </el-row>
                                  </el-main>
                                </el-container>
                                <!-- 一级评论评论内容 -->
                                <p style="height: auto; margin-bottom: 0px;">
                                  <!-- <el-tooltip placement="top">
                                    <div slot="content" style="max-width: 500px; line-height: 1.5;">
                                      {{ item.visibleList === undefined ? '' : toNameList(item.visibleList) }}
                                    </div>
                                    <el-tag v-if="item.visibleList !== undefined && toNameList(item.visibleList) === '全部可见'" size="small" effect="light" :hit="true" :disable-transitions="true" type="success"><i class="el-icon-circle-check" /> 全部可见</el-tag>
                                    <el-tag v-else-if="item.visibleList === undefined" size="small" effect="light" :hit="true" :disable-transitions="true" type="info"><i class="el-icon-loading" /> 数据缓冲</el-tag>
                                    <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="danger"><i class="el-icon-remove-outline" /> 指定可见</el-tag>
                                  </el-tooltip>
                                  <el-tag v-if="item.tid" size="small" effect="light" :hit="true" :disable-transitions="true"> {{ menu.find(menu_item => menu_item.id === item.tid) ? menu.find(menu_item => menu_item.id === item.tid).type : '' }}</el-tag>
                                  <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="info"> 话题未分组</el-tag> -->
                                  <!-- <el-tag v-if="!item.state" size="small" effect="light" :hit="true" :disable-transitions="true"><i class="el-icon-remove-outline" /> 进行中</el-tag> -->
                                  <!-- <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="success"><i class="el-icon-circle-check" /> 已完成</el-tag> -->
                                </p>
                                <div style="padding-bottom: 5px">
                                  <span style="height: auto;" class="first-comment">
                                    {{ item.content }}
                                  </span>
                                </div>
                                <!-- 回复一级评论 -->
                                <el-collapse-transition>
                                  <div v-if="item.replyDisplay">
                                    <el-input
                                      ref="input"
                                      v-model="childComments"
                                      type="text"
                                      style="width: 95%;"
                                      placeholder="请输入评论内容 . . ."
                                      @keyup.enter="reply_submit(item, '父级', index)"
                                      @blur="lose(item)"
                                    >
                                      <!-- <el-checkbox-group slot="prepend" v-model="childCommentsCheckbox">
                                        <el-checkbox label="匿名评论" />
                                      </el-checkbox-group> -->
                                      <el-button slot="append" @click="reply_submit(item, '父级', index)">发表评论</el-button>
                                    </el-input>
                                  </div>
                                </el-collapse-transition>
                                <!-- 次级评论 -->
                                <div class="second">
                                  <ul style="margin-bottom: 0px; margin-left: -45px">
                                    <div v-for="(sons, sons_index) in item.sons" :key="sons_index">
                                      <el-divider class="mydivider" />
                                      <div class="top">
                                        <div class="second-content">
                                          <!-- 次级评论用户昵称 -->
                                          <h3 v-if="sons.anonymity" class="second-username">{{ sons.anonymityName + '(匿名)' }}</h3>
                                          <h3 v-else class="second-username">{{ toUserName(sons.uid) }}</h3>
                                          <div>
                                            <!-- 次级评论评论时间 -->
                                            <span class="second-time">{{ sons.date }}</span>
                                            <!-- 次级评论内容 xxx回复xxx：评论内容-->
                                            <p class="second-comment">
                                              <span v-if="sons.toId !== item.id" class="second-reply">
                                                <span v-if="sons.anonymity" class="to_reply">{{ sons.anonymityName + '(匿名)' }}</span>
                                                <span v-else class="to_reply">{{ toUserName(sons.uid) }}</span>
                                                回复
                                                <!-- <span v-if="item.sons.filter(arr => arr.id === sons.to_id).length > 0" class="to_reply">匿名用户</span> -->
                                                <span class="to_reply">{{ toUserName(sons.toUid) }}</span>：
                                              </span>
                                              {{ sons.content }}
                                            </p>
                                          </div>
                                          <!-- 次级评论评论点赞 -->
                                          <div
                                            class="second-right"
                                          >
                                            <el-button-group>
                                              <el-button v-if="isAuthor(sons.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="danger" icon="el-icon-delete" @click="comment_delete(sons, '子级')" />
                                              <el-button v-else type="danger" style="padding: 5px 10px 5px 10px;" size="mini" icon="el-icon-delete" disabled />
                                              <el-button v-if="isAuthor(sons.uid)" style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" @click="comment_edit(sons, '子级')" />
                                              <el-button v-else style="padding: 5px 10px 5px 10px;" size="mini" type="success" icon="el-icon-edit" disabled />
                                              <el-button style="padding: 5px 10px 5px 10px;" size="mini" type="primary" icon="el-icon-chat-square" @click="comment_input(sons)" />
                                            </el-button-group>
                                          </div>
                                        </div>
                                      </div>
                                      <!-- 回复次级评论 -->
                                      <el-collapse-transition>
                                        <div v-if="sons.replyDisplay">
                                          <el-input
                                            v-model="childComments"
                                            style="left: 18px; padding-bottom: 10px; padding-right: 32px;"
                                            type="text"
                                            placeholder="请输入回复内容 . . ."
                                            @keyup.enter="reply_submit(sons,'子级',index,sons_index)"
                                            @blur="lose(sons)"
                                          >
                                            <!-- <el-checkbox-group slot="prepend" v-model="childCommentsCheckbox">
                                              <el-checkbox label="匿名回复" />
                                            </el-checkbox-group> -->
                                            <el-button slot="append" @click="reply_submit(sons,'子级',index,sons_index)">发表回复</el-button>
                                          </el-input>
                                        </div>
                                      </el-collapse-transition>
                                    </div>
                                  </ul>
                                </div>
                              </div>
                            </div>
                            <!-- 发表评论 -->
                            <div class="head" style="height: auto;">
                              <transition name="el-fade-in-linear">
                                <div v-if="currentComments.length === 0">
                                  <el-input
                                    ref="input"
                                    v-model="firstComments"
                                    type="text"
                                    placeholder="请输入讨论内容 . . ."
                                    style="width: 92%;"
                                    @focus="obtain"
                                    @blur="lose"
                                    @keyup.enter="submit"
                                  >
                                    <!-- <el-checkbox-group slot="prepend" v-model="firstCommentChecklist">
                                      <el-checkbox label="匿名讨论" />
                                      <el-checkbox label="指定可见" />
                                    </el-checkbox-group> -->
                                    <el-button slot="append" @click="submit">发布讨论</el-button>
                                  </el-input>
                                </div>
                              </transition>
                            </div>
                          </div>
                          <!-- </div> -->
                        </el-timeline>
                      </div>
                      <!-- <el-collapse-transition> -->
                      <el-empty v-if="currentComments.length === 0" description="暂无动态" />
                      <!-- </el-collapse-transition> -->
                    </div>
                    <!-- ############################################################### -->
                  </el-tab-pane>
                  <el-tab-pane v-if="curRole.includes('teacher') || curRole.includes('admin')" label="退回" name="third">
                    <div class="block" style="line-height: 30px;">
                      <el-tag type="warning">
                        注意：如需退回当前小结，请在下方<span style="color: brown">输入框</span>内编辑<span style="color: brown">退回原因</span>，点击<span style="color: brown">退回按键</span>后系统会以下方信息为内容自动为其<span style="color: brown">发送邮件</span>。
                      </el-tag>
                      <el-input v-model="returnNote" style="margin-top: 10px; margin-bottom: 10px;" placeholder="请输入退回原因" type="textarea" :autosize="{ minRows: 3, maxRows: 6}" />
                      <el-button slot="reference" type="primary" size="mini" icon="el-icon-delete" @click="handleReturn">退回</el-button>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </el-card>
            </el-col>
          </el-row>
          <!-- <br> -->
        </el-main>
      </el-container>
    </el-drawer>

    <el-form :inline="true" class="demo-form-inline">
      <el-form-item>
        <el-card class="box-card">
          <el-divider content-position="left" class="divider1">
            <span style="color: #409EFF;font-weight: bold;">
              当前上传任务
            </span>
          </el-divider>
          <div style="padding:0;top:50px;position:absolute">
            <transition name="fade">
              <el-badge v-if="!taskdate[0]">
                <el-button type="info">
                  数据刷新中，请稍后
                </el-button>
              </el-badge>
            </transition>
            <transition name="fade">
              <el-badge v-if="uploadTask && taskdate[0]" is-dot>
                <el-button type="warning">
                  当前存在上传任务：
                  <span>{{ getMyTime((taskdate)[0]) }}</span>
                  至
                  <span>{{ getMyTime((taskdate)[1]) }}</span>
                </el-button>
              </el-badge>
            </transition>
            <transition name="fade">
              <el-badge v-if="!uploadTask && taskdate[0]">
                <!-- button：动态获取当前上传文件任务 -->
                <el-button type="info">
                  当前存在上传任务，不在时间段内：
                  <span>{{ getMyTime((taskdate)[0]) }}</span>
                  至
                  <span>{{ getMyTime((taskdate)[1]) }}</span>
                </el-button>
              </el-badge>
            </transition>
          </div>
          <el-divider content-position="left" class="divider20">
            <span style="color: #409EFF;font-weight: bold;">
              当前提交进度
            </span>
          </el-divider>
          <el-divider content-position="right" class="divider21">
            <span style="color: #409EFF;font-weight: bold;">
              {{ getProgressItem() }}
            </span>
          </el-divider>
          <div style="bottom:20px;position:absolute">
            <el-progress
              style="bottom:-5px;position:absolute;width:675px;"
              :percentage="finishDegree"
              class="el-progress"
              :stroke-width="40"
              :text-inside="true"
              :format="setProgressText()"
              :status="setProgressStatus()"
            />
          </div>
        </el-card>
      </el-form-item>
      <el-form-item>
        <el-card class="box-card-small">
          <template>
            <el-tabs v-if="teacherLists.length !== 0" :value="this.$store.state.user.roles.includes('admin')?teacherLists[0].username + teacherLists[0].name:(this.$store.state.user.roles.includes('doctor')||this.$store.state.user.roles.includes('master')?toUserSupervisorName(this.$store.state.user.id):this.$store.state.user.username + this.$store.state.user.name)">
              <el-tab-pane v-for="(teacher, index) in teacherLists" :key="index" :label="teacher.username + teacher.name + '组'" :name="teacher.username + teacher.name">
                <el-row type="flex" class="row-ellipsis">
                  <el-col :span="3"><el-tag type="success">已提交</el-tag></el-col>
                  <el-col :span="1"><el-divider direction="vertical" /></el-col>
                  <el-col :span="20">
                    <div id="nav1" style="overflow-y:hidden;overflow-x:auto;height:100%;">
                      <transition-group name="fade2">
                        <template v-if="doneTaskLists">
                          <div v-for="student in doneTaskLists.filter(item => toUserSupervisor(item) === teacher.id)" :key="student" style="display:inline-block">
                            <el-tag
                              type="success"
                              effect="plain"
                            >
                              {{ doneTaskName(student) }}
                            </el-tag>
                            <!-- <span>{{ '\xa0' }}</span> -->
                          </div>
                        </template>
                      </transition-group>
                    </div>
                  </el-col>
                </el-row>
                <el-row type="flex" class="row-ellipsis">
                  <el-col :span="3"><el-tag type="warning">已补交</el-tag></el-col>
                  <el-col :span="1"><el-divider direction="vertical" /></el-col>
                  <el-col :span="20">
                    <div id="nav2" style="overflow-y:hidden;overflow-x:auto;height:100%;">
                      <transition-group name="fade2">
                        <template v-if="almostTaskLists">
                          <div v-for="student in almostTaskLists.filter(item => toUserSupervisor(item) === teacher.id)" :key="student" style="display:inline-block">
                            <el-tag
                              type="warning"
                              effect="plain"
                            >
                              {{ almostTaskName(student) }}
                            </el-tag>
                            <!-- <span>{{ '\xa0' }}</span> -->
                          </div>
                        </template>
                      </transition-group>
                    </div>
                  </el-col>
                </el-row>
                <el-row type="flex" class="row-ellipsis">
                  <el-col :span="3"><el-tag type="danger">未提交</el-tag></el-col>
                  <el-col :span="1"><el-divider direction="vertical" /></el-col>
                  <el-col :span="20">
                    <div id="nav3" style="overflow-y:hidden;overflow-x:auto;height:100%;">
                      <transition-group name="fade2">
                        <template v-if="noneTaskLists">
                          <div v-for="student in noneTaskLists.filter(item => toUserSupervisor(item) === teacher.id)" :key="student" style="display:inline-block">
                            <el-tag
                              type="danger"
                              effect="plain"
                            >
                              {{ noneTaskName(student) }}
                            </el-tag>
                            <!-- <span>{{ '\xa0' }}</span> -->
                          </div>
                        </template>
                      </transition-group>
                    </div>
                  </el-col>
                </el-row>
              </el-tab-pane>
            </el-tabs>
          </template>
        </el-card>
      </el-form-item>
    </el-form>

    <!--查询表单-->
    <el-form :inline="true" :model="selectFileCondition" class="demo-form-inline">
      <el-form-item v-if="!curRole.includes('doctor') && !curRole.includes('master')" label="姓名" prop="uid">
        <el-select v-model="selectFileCondition.uid" placeholder="请选择姓名" clearable>
          <!-- <el-option v-for="item in this.$store.state.users.selectUsersInfo.rows?this.$store.state.users.selectUsersInfo.rows.filter(items => items.roleszh ==='博士研究生' || items.roleszh ==='硕士研究生'):[]" :key="item.id" :label="item.name" :value="item.id" /> -->
          <el-option-group
            v-for="group in studentLists"
            :key="group.teacher.id"
            :label="group.teacher.username + group.teacher.name"
          >
            <el-option
              v-for="item in group.student"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
              <span style="float: left">{{ item.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh }}</span>
            </el-option>
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item v-if="!curRole.includes('doctor') && !curRole.includes('master')" label="导师组" prop="supervisor">
        <el-select v-model="selectFileCondition.supervisor" multiple placeholder="请选择导师组" clearable>
          <!-- <el-option v-for="item in this.$store.state.users.selectUsersInfo.rows?this.$store.state.users.selectUsersInfo.rows.filter(items => items.roleszh ==='博士研究生' || items.roleszh ==='硕士研究生'):[]" :key="item.id" :label="item.name" :value="item.id" /> -->
          <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="时间">
        <MyDatePicker2 :key="childDatePicker2Key" ref="childDatePicker2" :selected-date="taskdate" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleSelectButton">
          查询
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-button v-if="curRole.includes('teacher') || curRole.includes('admin')" type="success" icon="el-icon-document" @click="statistics">
          统计
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-popover
          width="400"
          trigger="click"
        >
          <span>请选择上传任务起止时间段：</span>
          <br><br>
          <MyDatePicker ref="childDatePicker" @watchChild="watchChild" />
          <br>
          <el-button v-if="curRole.includes('admin')" slot="reference" type="primary" icon="el-icon-check">管理员添加上传任务</el-button>
        </el-popover>
      </el-form-item>
      <el-form-item>
        <el-button v-if="curRole.includes('admin')" type="primary" icon="el-icon-check" @click="updateUploadTaskFunction">管理员修改上传任务</el-button>
      </el-form-item>
      <el-form-item>
        <!-- button：上传文件 -->
        <el-button v-if="uploadTask && !curRole.includes('teacher') && !updateFlag" type="primary" icon="el-icon-upload2" @click="uploadFileButton">
          点击上传文件
        </el-button>
        <el-button v-if="uploadTask && !curRole.includes('teacher') && updateFlag" type="success" icon="el-icon-upload2" @click="updateFileButton">
          点击更新文件
        </el-button>
        <el-button v-if="!uploadTask && !curRole.includes('teacher')" type="info" icon="el-icon-close" disabled>
          暂时不可上传
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-button v-if="!uploadTask && !curRole.includes('teacher')" type="warning" icon="el-icon-bell" @click="uploadFileButton">
          补交
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-button v-if="!curRole.includes('teacher')" type="danger" icon="el-icon-minus" @click="deleteSelectedConfirm">
          批量删除
        </el-button>
      </el-form-item>
    </el-form>
    <!-- 文件列表 -->
    <el-table ref="fileTable" v-loading="tableLoading" highlight-current-row :row-class-name="tableRowClassName" :data="tableData" style="width: 100%" @selection-change="handleSelectionChange" @filter-change="handleFilterChange">
      <el-table-column type="selection" min-width="5%" />
      <el-table-column align="center" prop="fileName" sortable label="文件名" />
      <el-table-column align="center" prop="note" width="10px" sortable="custom" :sort-orders="['descending', 'ascending', null]" label="">
        <template>
          {{ }}
        </template>
      </el-table-column>
      <el-table-column align="center" prop="uidzh" sortable label="上传来源" />
      <el-table-column align="center" prop="teacher" sortable label="导师组">
        <template slot-scope="scope">
          <!-- <el-tag :type="fileTypeOptions[scope.row.type].tag_type">{{ scope.row.type }}</el-tag> -->
          <span>{{ toUserSupervisorName(scope.row.uid) }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="uploadTime" sortable="custom" :sort-orders="['descending', 'ascending', null]" label="上传时间" />
      <el-table-column align="center" prop="fileSize" label="文件大小" :formatter="formatterFileSize" />
      <el-table-column align="center" prop="type" label="文件类型">
        <template slot-scope="scope">
          <el-tag :type="fileTypeOptions[scope.row.type].tag_type">{{ scope.row.type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column v-if="!curRole.includes('teacher') && !curRole.includes('admin')" align="center" label="操作" width="280px">
        <template slot-scope="scope">
          <el-button type="success" @click="handleGetComment(scope.row)">查看评阅</el-button>
          <el-button type="primary" @click="handleDownload(scope.row)">下载</el-button>
          <el-button type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
      <el-table-column v-else align="center" label="操作" width="280px">
        <template slot-scope="scope">
          <el-button v-if="!getInputNote(scope.row.note)" type="success" @click="handleComment(scope.row)">评阅</el-button>
          <el-button v-if="getInputNote(scope.row.note)" type="info" @click="handleComment(scope.row)">已读</el-button>
          <!-- <el-button v-if="getInputNote(scope.row.note)" :key="buttonKey" :type="buttonType" @click="handleComment(scope.$index, scope.row)">已读</el-button> -->
          <!-- <el-button v-if="!getInputNote(scope.row.note)" :key="buttonKey" type="success" @click="handleComment(scope.$index, scope.row)">评阅</el-button> -->
          <el-button type="primary" @click="handleDownload(scope.row)">下载</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div>
      <MyPagination ref="childPagination" :top-current-page="currentPage" @selectByPage="smartSelect" />
      <!-- <MyPagination ref="childPagination" @selectByPage="handleDefaultSelect" /> -->
    </div>
    <!-- <chatRoom ref="childChatRoom" /> -->
  </div>
</template>

<script>

const fileTypeOptions = {
  '两周小结': { key: 1, display_name: '两周小结', tag_type: '' }
}

const flagTypeOptions = {
  '未提交': { key: 1, display_name: '未提交', tag_type: 'danger' },
  '已提交': { key: 2, display_name: '已提交', tag_type: 'success' },
  '已补交': { key: 3, display_name: '已补交', tag_type: 'warning' }
}

import { getFiles, uploadFile, updateFile, downloadFileCheckByIDs, downloadFileByIDs, setUploadTask, getUploadTask, updateUploadTask, sendWeekSummaryReviewMail, sendWeekSummaryReturnMail, getStatistics, getFilesByIds } from '@/api/upload'
import { getChatRoom, saveChatRoom, deleteChatRoom, updateChatRoom } from '@/api/chatRoom'
import MyDatePicker from '@/views/resourcemanager/MyDatePicker'
import MyDatePicker2 from '@/views/resourcemanager/MyDatePicker2'
import MyPagination from '@/views/public/MyPagination'
// import chatRoom from '@/views/resourcemanager/chatRoom'
// import MyPdf from '@/views/public/MyPdf'
import PDFViewer from '@/views/public/PDFViewer.vue'
import { getTeacherList } from '@/api/user'
import FileSaver from 'file-saver'
import * as XLSX from 'xlsx'
// import { Loading } from 'element-ui'

const baiJiaXing = ['赵', '钱', '孙', '李', '周', '吴', '郑', '王', '冯', '陈', '楮', '卫', '蒋', '沈', '韩', '杨', '朱', '秦', '尤', '许', '何', '吕', '施', '张', '孔', '曹', '严', '华', '金', '魏', '陶', '姜', '戚', '谢', '邹', '喻', '柏', '水', '窦', '章', '云', '苏', '潘', '葛', '奚', '范', '彭', '郎', '鲁', '韦', '昌', '马', '苗', '凤', '花', '方', '俞', '任', '袁', '柳', '酆', '鲍', '史', '唐', '费', '廉', '岑', '薛', '雷', '贺', '倪', '汤', '滕', '殷', '罗', '毕', '郝', '邬', '安', '常', '乐', '于', '时', '傅', '皮', '卞', '齐', '康', '伍', '余', '元', '卜', '顾', '孟', '平', '黄', '和', '穆', '萧', '尹', '姚', '邵', '湛', '汪', '祁', '毛', '禹', '狄', '米', '贝', '明', '臧', '计', '伏', '成', '戴', '谈', '宋', '茅', '庞', '熊', '纪', '舒', '屈', '项', '祝', '董', '梁', '杜', '阮', '蓝', '闽', '席', '季', '麻', '强', '贾', '路', '娄', '危', '江', '童', '颜', '郭', '梅', '盛', '林', '刁', '锺', '徐', '丘', '骆', '高', '夏', '蔡', '田', '樊', '胡', '凌', '霍', '虞', '万', '支', '柯', '昝', '管', '卢', '莫', '经', '房', '裘', '缪', '干', '解', '应', '宗', '丁', '宣', '贲', '邓', '郁', '单', '杭', '洪', '包', '诸', '左', '石', '崔', '吉', '钮', '龚', '程', '嵇', '邢', '滑', '裴', '陆', '荣', '翁', '荀', '羊', '於', '惠', '甄', '麹', '家', '封', '芮', '羿', '储', '靳', '汲', '邴', '糜', '松', '井', '段', '富', '巫', '乌', '焦', '巴', '弓', '牧', '隗', '山', '谷', '车', '侯', '宓', '蓬', '全', '郗', '班', '仰', '秋', '仲', '伊', '宫', '宁', '仇', '栾', '暴', '甘', '斜', '厉', '戎', '祖', '武', '符', '刘', '景', '詹', '束', '龙', '叶', '幸', '司', '韶', '郜', '黎', '蓟', '薄', '印', '宿', '白', '怀', '蒲', '邰', '从', '鄂', '索', '咸', '籍', '赖', '卓', '蔺', '屠', '蒙', '池', '乔', '阴', '郁', '胥', '能', '苍', '双', '闻', '莘', '党', '翟', '谭', '贡', '劳', '逄', '姬', '申', '扶', '堵', '冉', '宰', '郦', '雍', '郤', '璩', '桑', '桂', '濮', '牛', '寿', '通', '边', '扈', '燕', '冀', '郏', '浦', '尚', '农', '温', '别', '庄', '晏', '柴', '瞿', '阎', '充', '慕', '连', '茹', '习', '宦', '艾', '鱼', '容', '向', '古', '易', '慎', '戈', '廖', '庾', '终', '暨', '居', '衡', '步', '都', '耿', '满', '弘', '匡', '国', '文', '寇', '广', '禄', '阙', '东', '欧', '殳', '沃', '利', '蔚', '越', '夔', '隆', '师', '巩', '厍', '聂', '晁', '勾', '敖', '融', '冷', '訾', '辛', '阚', '那', '简', '饶', '空', '曾', '毋', '沙', '乜', '养', '鞠', '须', '丰', '巢', '关', '蒯', '相', '查', '后', '荆', '红', '游', '竺', '权', '逑', '盖', '益', '桓', '公']
const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

export default {
  name: 'WeekSummary',
  components: {
    MyDatePicker,
    MyDatePicker2,
    MyPagination,
    // MyPdf,
    PDFViewer
    // chatRoom
  },
  data() {
    return {
      downloadProgress: 0,
      uploadProgress: 0,
      downloadProgressDialogVisible: false,
      uploadProgressDialogVisible: false,
      selectedUploadTask: {},
      selectedUid: 0,
      selectedTeacherIndex: 0,
      childDatePicker2Key: 0,
      vmUserList: [],
      vmFileList: [],
      progressVisible: false,
      currentPage: 1,
      selfStudentsFlag: false,
      // filterStatusValueList: [],
      // filterStatus: [{ text: '李长河', value: 0 }, { text: '曾三友', value: 1 }, { text: '刘小波', value: 2 }, { text: '朱媛', value: 3 }],
      selectedTeacher: '',
      selectedStudent: '',
      teacherLists: [],
      studentLists: [],
      paginationSwitch: false,
      // buttonKey: 0,
      // buttonType: 'success',
      defaultStr: '@',
      fullscreenLoading: false,
      tableLoading: false,
      pdfLoading: false,
      note: '',
      inputNote: '',
      firstFlag: true,
      curRole: this.$store.state.user.roles,
      newDate: new Date(),
      uploadFile: '',
      uploadUrl: '',
      uploadVisible: false,
      updateVisible: false,
      statisticsVisible: false,
      userList: [],
      fileTypeOptions,
      flagTypeOptions,
      userCondition: {
        name: ''
      },
      fileCondition: {
        type: '两周小结',
        uid: this.$store.state.user.id
      },
      fileConditionAdmin: {
        type: '两周小结'
      },
      selectFileCondition: {
        uid: '',
        supervisor: [],
        type: '两周小结',
        uploadTime: '',
        uploadTime2: ''
      },
      uploadTask: false,
      // 复选框选中记录集合
      multipleSelection: [],
      // 被选中的ids
      selectedIds: [],
      tableData: [],
      statisticsData: [],
      fileList: [],
      taskdate: [],
      addTaskItem: true,
      activeNames: ['1'],
      defaultDate1: 0,
      defaultDate2: 0,
      noneTaskLists: [],
      doneTaskLists: [],
      almostTaskLists: [],
      lastTaskList: [],
      finishDegree: 0,
      tableData2: [],
      updateFlag: false,
      drawerVisible: false,
      commentInput: '',
      commentFileId: 0,
      commentPopoverVisible: false,
      commentFileInfo: {
        id: '',
        uid: '',
        note: ''
      },
      getCommentFlag: false,
      loading: false,
      pdfVisible: false,
      fileblob: '',
      objUrl: '',
      emailChecked: true,
      returnNote: '',
      uploadTaskList: [],
      currentComments: [],
      anonymityAvatar: 'https://cdn.zhuanzhi.ai/images/wx/597d75ceefcffc4ace75fc81c665424d',
      firstComments: '',
      firstCommentChecklist: [],
      firstCommentSelect: [],
      childComments: '',
      childCommentsCheckbox: false,
      menu: [],
      editCommentFlag: false,
      editCommentForm: {
        id: '',
        uid: '',
        tid: '',
        fid: '',
        date: '',
        content: '',
        anonymity: false,
        visibleFlag: false,
        visibleSelect: [],
        visibleMap: [],
        currentDate: new Date()
      }
    }
  },
  computed: {
    def() {
      return this.progressVisible
    }
  },
  watch: {
    commentFileInfo(newValue, oldValue) {
      // console.log(newValue)
      // console.log(newValue)
      if (newValue) {
        this.note = newValue.note
      }
      // if (newValue === undefined || newValue === null || newValue === '') {
      //   this.note = ''
      // }
      // console.log(thisnote)
    },
    drawerVisible(newValue, oldValue) {
      if (newValue === false) {
        setTimeout(() => {
          this.getCommentFlag = false
          // this.$refs.childMyPdf.currentPage = (localStorage.getItem('lastpage') - 0) || 1
          // console.log(this.$refs.childMyPdf.currentPage)
        }, 500)
      }
    }
  },
  created() {
    this.initialize()
    // this.getUsers()
    // this.getUserLists()
  },
  beforeMount() {
  },
  mounted() {
    // this.initialize()
    // this.initGlobal()
  },
  updated() {
    if (this.firstFlag) {
      if (this.vmUserList.length) {
        this.updateGlobal()
      }
    }
  },
  inject: ['reload'], // 注入
  methods: {
    async initGlobal() {
      // await this.getUserLists()
      await this.getUploadTaskFunction()
      await this.popUpDialog()
    },
    async updateGlobal() {
      await this.getDefaultUsers()
      await this.handleDefaultSelect()
      await this.setFirstFlag()
      // await this.initScroll()
    },
    async initialize() {
      await this.getUserLists()
      await this.initGlobal()
    },
    setFirstFlag() {
      this.firstFlag = false
    },
    popUpDialog() {
      const curTime = this.getMyTime2(new Date())
      if (!this.$store.state.user.roles.includes('teacher') && !this.$store.state.user.roles.includes('admin')) {
        this.$notify({
          title: '上传文件命名格式要求',
          message: this.$createElement('i', { style: 'color: teal' }, '两周小结：\'姓名\'+\'年月日\'，如：' + this.$store.state.user.name + curTime),
          duration: 20000,
          offset: 45,
          customClass: 'notify-weeksummary'
        })
      }
    },
    initSortTable() {
      const sortField = [
        {
          multiOrder: 'descending',
          property: 'uploadTime'
        },
        {
          multiOrder: 'ascending',
          property: 'note'
        }
      ]
      sortField.forEach((column) => {
        this.handleOrderChange(column)
      })
    },
    handleOrderChange(column) {
      // sortNote
      if (column.multiOrder) {
        let table = JSON.parse(JSON.stringify(this.tableData))
        if (column.multiOrder === 'descending') {
          table = table.sort((itemA, itemB) => {
            if (navigator.userAgent.indexOf('Firefox') >= 0) {
              const flag = Date.parse(itemA[column.property]) > Date.parse(itemB[column.property])
              return flag ? 1 : -1
            } else if (navigator.userAgent.indexOf('Chrome') >= 0) {
              const flag = Date.parse(itemA[column.property]) > Date.parse(itemB[column.property])
              return flag ? -1 : 1
            }
          })
        } else {
          table = table.sort((itemA, itemB) => {
            // if (!isNaN(itemA[column.property])) {
            //   return itemA[column.property] - itemB[column.property]
            // } else {
            // console.log('itemA', this.getInputNote(itemA[column.property]))
            // console.log('itemB', this.getInputNote(itemB[column.property]))
            const flag = this.getInputNote(itemA[column.property]) < this.getInputNote(itemB[column.property])
            return flag ? -1 : 1
            // }
          })
        }
        this.tableData = table
      }
    },
    getUserLists() {
      // console.log('getUserLists')
      getTeacherList().then((res) => {
        // console.log('getTeacherLists')
        this.teacherLists = res.data ? res.data : []
        this.selectedTeacher = this.teacherLists[0].id
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ teacher: this.teacherLists[i], student: [] })
        }
        this.getStudentLists()
      }).catch(() => {
      })
    },
    exportExcel(teacher, index) {
      var wb = XLSX.utils.table_to_book(document.querySelector('#out-table' + index))
      var wbout = XLSX.write(wb, { bookType: 'xlsx', bookSST: true, type: 'array' })
      try {
        FileSaver.saveAs(new Blob([wbout], { type: 'application/octet-stream' }), '两周小结提交统计-' + teacher + '.xlsx')
      } catch (e) { if (typeof console !== 'undefined') console.log(e, wbout) }
      return wbout
    },
    handleSelectTask(row) {
      this.selectedUploadTask = row
      this.handleSelectByCase()
    },
    handleSelectUid(uid) {
      this.selectedUid = uid
      this.handleSelectByCase()
    },
    handleSelectByCase() {
      const getFileCondition = {
        'uid': this.selectedUid,
        'type': '两周小结',
        'uploadTime': this.getMyTime(this.selectedUploadTask.start),
        'uploadTime2': this.getMyTime(this.selectedUploadTask.deadline)
      }
      console.log(this.selectedUploadTask)
      console.log(this.getMyTime(this.selectedUploadTask.deadline))
      const conditionData = {
        'fileCondition': getFileCondition,
        'currentPage': 1,
        'pageSize': 10
      }
      getFiles(null, conditionData).then((res) => {
        // console.log('res', res)
        res.data.rows[0].flag = '已提交'
        this.commentFileInfo = res.data.rows[0]
        this.commentFileId = res.data.rows[0].id
        this.handleRead(res.data.rows[0])
        if (res.data.totalCount !== 0) {
          this.getCurrentChatRoom(this.commentFileId)
        }
      }).catch(() => {
        this.$message({
          message: '学生【' + this.studentLists[this.selectedTeacherIndex].student.find(item => item.id === this.selectedUid).name + '】在该时间段内未提交两周小结',
          type: 'warning'
        })
      })
    },
    reloadSelectData() {
      const getFileCondition = {
        'uid': this.selectedUid,
        'type': '两周小结',
        'uploadTime': this.getMyTime(this.selectedUploadTask.start),
        'uploadTime2': this.getMyTime(this.selectedUploadTask.deadline)
      }
      const conditionData = {
        'fileCondition': getFileCondition,
        'currentPage': 1,
        'pageSize': 10
      }
      getFiles(null, conditionData).then((res) => {
        // console.log('res', res)
        res.data.rows[0].flag = '已提交'
        this.commentFileInfo = res.data.rows[0]
        this.commentFileId = res.data.rows[0].id
        // this.handleRead(res.data.rows[0])
        if (res.data.totalCount !== 0) {
          this.getCurrentChatRoom(this.commentFileId)
        }
      }).catch(() => {
        this.$message({
          message: '学生【' + this.studentLists[this.selectedTeacherIndex].student.find(item => item.id === this.selectedUid).name + '】在该时间段内未提交两周小结',
          type: 'warning'
        })
      })
    },
    getCurrentChatRoom(fid) {
      const conditionCommentData = {
        'fid': fid
      }
      getChatRoom(conditionCommentData).then((response) => {
        this.currentComments = response.data
      })
    },
    getStudentLists() {
      this.$store.dispatch('users/getAllUsersNoPages').then((res) => {
        this.vmUserList = res
        for (let i = 0; i < this.vmUserList.length; i++) {
          if (this.vmUserList[i].roleszh.includes('博士研究生') || this.vmUserList[i].roleszh.includes('硕士研究生')) {
            for (let j = 0; j < this.teacherLists.length; j++) {
              if (this.vmUserList[i].supervisor === this.studentLists[j].teacher.id) {
                this.studentLists[j].student.push(this.vmUserList[i])
              }
            }
          }
        }
        for (let i = 0; i < this.$store.getters.users.rows ? this.$store.getters.users.rows.length : 0; i++) {
          if (this.$store.getters.users.rows[i].roleszh.includes('博士研究生') || this.$store.getters.users.rows[i].roleszh.includes('硕士研究生')) {
            var user = {
              id: this.$store.getters.users.rows[i].id,
              name: this.$store.getters.users.rows[i].name
            }
            this.userList.push(user)
          }
        }
        const newArr = this.vmUserList.filter((item, index) => {
          return item.roleszh.includes('博士研究生') || item.roleszh.includes('硕士研究生')
        })
        this.vmUserList = newArr
      }).catch(() => {
      })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    handleFilterChange(val) {
      this.filterStatusValueList = []
      for (var i = 0; i < val.filter.length; i++) {
        for (var j = 0; j < this.filterStatus.length; j++) {
          if (this.filterStatus[j].value === val.filter[i]) {
            this.filterStatusValueList.push(this.filterStatus[j].text)
          }
        }
      }
      this.filterBySupervisor(this.filterStatusValueList)
    },
    checkType(file, fileList) {
      const fileType = file.name.substring(file.name.lastIndexOf('.') + 1)
      if (fileType !== 'pdf') {
        this.$message({
          type: 'error',
          message: '上传文件格式不正确！'
        })
        fileList.pop()
      } else if (file.size / 1024 / 1024 > 20) {
        this.$message({
          type: 'error',
          message: '上传文件大小不能超过5MB！'
        })
        fileList.pop()
      } else {
        this.uploadFile = file
        this.uploadUrl = URL.createObjectURL(this.uploadFile.raw)
      }
    },
    exceed(files, fileList) {
      this.$message.error('最多上传1个文件！')
    },
    nameIndex(index) {
      return 'out-table' + index
    },
    uploadFileFunction() {
      if (!this.uploadFile || !this.uploadFile.raw) {
        this.$message.error('请选择要上传的文件！')
        return
      }
      if (this.teacherLists === undefined) {
        getTeacherList()
      }
      const curTime = this.getMyTime2(new Date())
      const formData = new FormData()
      formData.append('uploadFile', this.uploadFile.raw)
      formData.append('fileName', this.$store.state.user.name + curTime)
      formData.append('type', '两周小结')
      formData.append('uid', this.$store.state.user.id)
      formData.append('uidzh', this.$store.state.user.name)
      formData.append('uploadTime', this.getMyTime(new Date()))
      formData.append('fileSize', this.uploadFile.size)
      formData.append('note', this.setDefaultNote())
      this.uploadProgressDialogVisible = true
      uploadFile(formData, (e) => {
        this.uploadProgress = Math.round(e.loaded / e.total * 100)
      }).then((response) => {
        setTimeout(() => {
          this.uploadProgressDialogVisible = false
          this.uploadProgress = 0
          this.uploadVisible = false
          loading.close()
          this.reload()
        }, 1000)
        // this.selectByPage()
      })
      this.$refs.upload.clearFiles()
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
    },
    updateFileFunction() {
      if (!this.uploadFile || !this.uploadFile.raw) {
        this.$message.error('请选择要上传的文件！')
        return
      }
      if (this.teacherLists === undefined) {
        getTeacherList()
      }
      const allFilesArr = this.lastTaskList.filter(item => item.uid === this.$store.state.user.id)
      const oldFilesList = []
      for (var i = 0; i < allFilesArr.length; i++) {
        oldFilesList.push(allFilesArr[i].id)
      }
      const formData = new FormData()
      const curTime = this.getMyTime2(new Date())
      formData.append('uploadFile', this.uploadFile.raw)
      formData.append('id', oldFilesList[0])
      formData.append('uploadFile', this.uploadFile.raw)
      formData.append('fileName', this.$store.state.user.name + curTime)
      formData.append('type', '两周小结')
      formData.append('uid', this.$store.state.user.id)
      formData.append('uidzh', this.$store.state.user.name)
      formData.append('uploadTime', this.getMyTime(new Date()))
      formData.append('fileSize', this.uploadFile.size)
      // formData.append('note', this.)
      this.uploadProgressDialogVisible = true
      updateFile(formData, (e) => {
        this.uploadProgress = Math.round(e.loaded / e.total * 100)
      }).then((response) => {
        setTimeout(() => {
          this.uploadProgressDialogVisible = false
          this.updateVisible = false
          this.uploadProgress = 0
          loading.close()
          this.reload()
        }, 1000)
        // this.selectByPage()
      })
      this.$refs.update.clearFiles()
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
    },
    addTask() {
      this.addTaskItem = true
    },
    handleUpload() {
      this.resetTemp()
      this.uploadVisible = true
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
    handleDownload(file) {
      this.tableLoading = true
      setTimeout(() => {
        downloadFileCheckByIDs(file.id).then((res) => {
          this.downloadProgressDialogVisible = true
          downloadFileByIDs(file.id, (e) => {
            this.downloadProgress = Math.round(e.loaded / e.total * 100)
          }).then((res) => {
            setTimeout(() => {
              this.downloadProgressDialogVisible = false
              this.downloadProgress = 0
            }, 1000)
            const blob = res.data
            const reader = new FileReader()
            reader.readAsDataURL(blob)
            reader.onload = (e) => {
              // 模拟a标签点击
              const a = document.createElement('a')
              // // 后端设置的文件名称在res.headers的 "content-disposition": "form-data; name=\"attachment\"; filename=\"name.zip\""
              const strSplit = file.fileLink.split('.')
              a.download = file.fileName + '.' + strSplit[strSplit.length - 1]
              a.href = e.target.result
              document.body.appendChild(a)
              a.click()
              document.body.removeChild(a)
            }
            this.tableLoading = false
            return res
          }).finally(() => {
            // this.loading = false
          })
        })
      }, 500)
    },
    handleRead(file) {
      downloadFileCheckByIDs(file.id).then((res) => {
        this.downloadProgressDialogVisible = true
        downloadFileByIDs(file.id, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((res) => {
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.downloadProgress = 0
          }, 1000)
          this.objUrl = this.getObjectURL(res.data)
          setTimeout(() => {
            if (!this.getCommentFlag) {
              this.$refs.noteInput.focus()
            }
          }, 200)
        }).finally(() => {
          this.loading = false
        })
      })
    },
    selectByPage() {
      // console.log(this.curRole[0] === 'admin')
      if (this.curRole.includes('admin') || this.curRole.includes('teacher')) {
        const conditionData = {
          'fileCondition': this.fileConditionAdmin,
          'currentPage': this.$refs.childPagination.currentPage,
          'pageSize': this.$refs.childPagination.pageSize
        }
        this.$store.dispatch('files/getFiles', conditionData).then(() => {
          if (this.$store.state.files.selectFilesInfo.rows === null) {
            this.$store.state.files.selectFilesInfo.rows = []
          }
          this.tableData = this.$store.state.files.selectFilesInfo.rows ? this.$store.state.files.selectFilesInfo.rows : []
          this.$refs.childPagination.totalCount = this.$store.state.files.selectFilesInfo.totalCount
        }).catch(() => {
        })
      } else {
        const conditionData = {
          'fileCondition': this.fileCondition,
          'currentPage': this.$refs.childPagination.currentPage,
          'pageSize': this.$refs.childPagination.pageSize
        }
        this.$store.dispatch('files/getFiles', conditionData).then(() => {
          if (this.$store.state.files.selectFilesInfo.rows === null) {
            this.$store.state.files.selectFilesInfo.rows = []
          }
          this.tableData = this.$store.state.files.selectFilesInfo.rows ? this.$store.state.files.selectFilesInfo.rows : []
          this.$refs.childPagination.totalCount = this.$store.state.files.selectFilesInfo.totalCount
        }).catch(() => {
        })
      }
    },
    filterBySupervisor(list) {
      var filterStudentsLists = []
      for (var i = 0; i < this.$store.state.files.selectFilesInfo.rows.length; i++) {
        if ((list.indexOf(this.toUserSupervisor(this.$store.state.files.selectFilesInfo.rows[i].uid)) !== -1)) {
          filterStudentsLists.push(this.$store.state.files.selectFilesInfo.rows[i])
        }
      }
      this.tableData = filterStudentsLists
      this.$refs.childPagination.totalCount = filterStudentsLists.length
    },
    uploadFileButton() {
      var curTime = new Date().getTime()
      var TimeArr = this.taskdate
      if (TimeArr) {
        var startTime = (this.taskdate)[0]
        var endTime = (this.taskdate)[1]
        var deadlineTime = (this.taskdate)[1] + 1000 * 60 * 60 * 24 * 7
        if (curTime >= startTime && curTime <= deadlineTime) {
          if (curTime >= startTime && curTime <= endTime) {
            this.uploadVisible = true
          } else {
            const confirmText = ['注意：上传任务截止时间48小时以内可以进行补交。', '此操作将已补交状态上传文件，是否继续?']
            const newDatas = []
            const h = this.$createElement
            for (const i in confirmText) {
              newDatas.push(h('p', null, confirmText[i]))
            }
            this.$confirm('提示', {
              title: '提示',
              showCancelButton: true,
              message: h('div', null, newDatas),
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              this.uploadVisible = true
            }).catch(() => {
              this.$message({
                type: 'info',
                message: '已取消补交'
              })
            })
          }
        } else {
          this.$message({
            showClose: true,
            message: '当前时间不在可提交范围',
            type: 'warning'
          })
        }
      } else {
        this.$message({
          showClose: true,
          message: '当前未设置时间',
          type: 'error'
        })
      }
    },
    updateFileButton() {
      var curTime = new Date().getTime()
      var TimeArr = this.taskdate
      if (TimeArr) {
        var startTime = (this.taskdate)[0]
        var endTime = (this.taskdate)[1]
        var deadlineTime = (this.taskdate)[1] + 1000 * 60 * 60 * 24 * 7
        if (curTime >= endTime && curTime <= deadlineTime) {
          const confirmText = ['注意：上传任务截止时间48小时以内可以进行补交。', '此操作将以补交状态提交文件，是否继续?']
          const newDatas = []
          const h = this.$createElement
          for (const i in confirmText) {
            newDatas.push(h('p', null, confirmText[i]))
          }
          this.$confirm('提示', {
            title: '提示',
            showCancelButton: true,
            message: h('div', null, newDatas),
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.updateVisible = true
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消补交'
            })
          })
        } else if (curTime >= startTime && curTime <= endTime) {
          const confirmText = ['注意：上传任务截止时间内可以重新上传。', '此操作将覆盖已上传文件并更新，是否继续?']
          const newDatas = []
          const h = this.$createElement
          for (const i in confirmText) {
            newDatas.push(h('p', null, confirmText[i]))
          }
          this.$confirm('提示', {
            title: '提示',
            showCancelButton: true,
            message: h('div', null, newDatas),
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.updateVisible = true
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消更新'
            })
          })
        }
      }
    },
    onSubmit() {
      this.$refs.childPagination.currentPage = 1
      this.selectByPage()
    },
    dateFormat() {
      var date = new Date()
      var year = date.getFullYear()
      var month = date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1
      var day = date.getDate() < 10 ? '0' + date.getDate() : date.getDate()
      var hours = date.getHours() < 10 ? '0' + date.getHours() : date.getHours()
      var minutes = date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()
      var seconds = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()
      const week = date.getDay()
      const weekArr = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
      return year + '年' + month + '月' + day + '日 ' + hours + ':' + minutes + ':' + seconds + ' ' + weekArr[week]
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
    getMyTime2(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() - 2000 + ''
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + ''
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ''
      return Y + M + D
    },
    getMyTime3(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate())
      return Y + M + D
    },
    timeToTimestamp(time) {
      const timestamp = Date.parse(new Date(time).toString())
      return timestamp
    },
    formatterFileSize(row, value) {
      if (value !== 'fileSize') {
        if (row.fileSize < 1024) {
          return row.fileSize + 'B'
        } else if (row < 1024 * 1024) {
          return (Number(row.fileSize) / 1024).toFixed(3) + 'KB'
        } else if (row.fileSize < 1024 * 1024 * 1024) {
          return (Number(row.fileSize) / 1024 / 1024).toFixed(3) + 'MB'
        } else {
          return (Number(row.fileSize) / 1024 / 1024 / 1024).toFixed(3) + 'GB'
        }
      } else {
        return row.fileSize
      }
    },
    formatterUid(row) {
      return this.$store.state.user.name
    },
    // 单条删除
    handleDelete(row) {
      this.$confirm('此操作将永久删除选中的记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.deleteSingle(row.id)
        this.$refs.childPagination.currentPage = 1
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
    },
    // 删除选中项
    deleteSingle(id) {
      this.selectedIds = []
      this.selectedIds[0] = id
      this.$store.dispatch('files/delete', this.selectedIds).then(() => {
        this.$refs.childPagination.currentPage = 1
        // this.selectByPage()
        const loading = this.$loading({
          lock: true,
          text: 'Loading'
        })
        setTimeout(() => {
          loading.close()
          this.reload()
        }, 500)
      }).catch(() => {
      })
    },
    // 批量删除
    deleteSelectedConfirm() {
      this.$confirm('此操作将永久删除选中的记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$refs.childPagination.currentPage = 1
        this.deleteByIds()
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
    },
    deleteByIds(id) {
      this.selectedIds = []
      if (this.multipleSelection.length > 0) {
        for (let i = 0; i < this.multipleSelection.length; i++) {
          this.selectedIds[i] = this.multipleSelection[i].id
        }
        this.$store.dispatch('files/delete', this.selectedIds).then(() => {
          this.$refs.childPagination.currentPage = 1
          // this.selectByPage()
          const loading = this.$loading({
            lock: true,
            text: 'Loading'
          })
          setTimeout(() => {
            loading.close()
            this.reload()
          }, 500)
        }).catch(() => {
        })
      } else {
        this.$message({
          type: 'warning',
          message: '您未选中任何记录'
        })
      }
    },
    setUploadTaskFunction() {
      var TimeArr = this.$refs.childDatePicker.getTimeArr()
      const data = {
        'start': this.getMyTime(TimeArr[0]),
        'end': this.getMyTime(TimeArr[1] + 1000 * 60 * 60 * 24),
        'deadline': this.getMyTime(TimeArr[1] + 1000 * 60 * 60 * 24 * 7)
      }
      setUploadTask(data).then((response) => {
        // this.selectByPage()
        const loading = this.$loading({
          lock: true,
          text: 'Loading'
        })
        setTimeout(() => {
          loading.close()
          this.reload()
        }, 500)
      })
    },
    updateUploadTaskFunction() {
      // ???
      var TimeArr = this.$refs.childDatePicker2.getTimeArr()
      getUploadTask(1).then((response) => {
        const lastTaskId = response.data[0].id
        const data = {
          'id': lastTaskId,
          'start': this.getMyTime(TimeArr[0]),
          'end': this.getMyTime(TimeArr[1] + 1000 * 60 * 60 * 24),
          'deadline': this.getMyTime(TimeArr[1] + 1000 * 60 * 60 * 24 * 7)
        }
        updateUploadTask(data)
      })
    },
    getUploadTaskFunction() {
      // console.log('getUploadTaskFunction')
      getUploadTask(30).then((response) => {
        this.uploadTaskList = response.data
        this.selectedUploadTask = response.data[0]
        this.defaultDate1 = response.data[0].start
        this.defaultDate2 = response.data[0].end
        this.taskdate[0] = response.data[0].start
        this.taskdate[1] = response.data[0].end
        this.childDatePicker2Key += 1
        var curTime = new Date().getTime()
        var TimeArr = this.taskdate
        if (TimeArr) {
          var startTime = (this.taskdate)[0]
          var endTime = (this.taskdate)[1]
          if (curTime >= startTime && curTime <= endTime) {
            this.uploadTask = true
          } else {
            this.uploadTask = false
          }
        } else {
          this.uploadTask = false
        }
      })
    },
    watchChild() {
      var curTime = new Date().getTime()
      var TimeArr = this.$refs.childDatePicker.getTimeArr()
      if (TimeArr) {
        var startTime = (this.$refs.childDatePicker.getTimeArr())[0]
        var endTime = (this.$refs.childDatePicker.getTimeArr())[1] + 1 * 1000 * 60 * 60 * 24
        if (curTime >= startTime && curTime <= endTime) {
          this.taskdate[0] = startTime
          this.taskdate[1] = endTime
          this.uploadTask = true
          this.setUploadTaskFunction()
        } else {
          this.taskdate[0] = startTime
          this.taskdate[1] = endTime
          this.uploadTask = false
          this.setUploadTaskFunction()
        }
      }
    },
    handleComment(row) {
      // console.log(this.studentLists)
      // this.pdfLoading = true
      this.selectedUid = row.uid
      this.selectedTeacherIndex = this.studentLists.findIndex(itemA => itemA.student.findIndex(itemB => itemB.id === row.uid) !== -1)
      setTimeout(() => {
        this.handleRead(row)
        this.drawerVisible = true
        this.commentFileId = row.id
        this.getCommentFileInfo()
      }, 100)
    },
    handleCommenetDeleteButton() {
      var oldnote = ''
      var newnote = ''
      oldnote = this.commentFileInfo.note
      var index = oldnote.indexOf(this.$store.state.user.name + '：') + this.$store.state.user.name.length + 1
      var endindex = oldnote.slice(index).indexOf('@') + oldnote.slice(0, index).length
      var endstr = oldnote.slice(endindex)
      newnote = oldnote.slice(0, index) + endstr
      const file = new File([], '')
      const formData = new FormData()
      formData.append('uploadFile', file)
      formData.append('id', this.commentFileId)
      formData.append('note', newnote)
      updateFile(formData, (e) => {}).then((response) => {
        this.reloadSelectData()
      })
      setTimeout(() => {
        localStorage.setItem('lastpage', this.$refs.childPagination.currentPage)
        setTimeout(() => {
          this.$refs.childPagination.currentPage = (localStorage.getItem('lastpage') - 0) || 1
          this.$refs.childPagination.handleCurrentChange(this.$refs.childPagination.currentPage)
          localStorage.removeItem('lastpage')
        }, 100)
      }, 300)
    },
    handleCommenetButton() {
      if (this.inputNote === '' || this.inputNote === undefined) {
        this.commentPopoverVisible = true
        setTimeout(() => {
          this.commentPopoverVisible = false
        }, 500)
      } else {
        var oldnote = ''
        var newnote = ''
        oldnote = this.commentFileInfo.note
        var index = oldnote.indexOf(this.$store.state.user.name + '：') + this.$store.state.user.name.length + 1
        var endindex = oldnote.slice(index).indexOf('@') + oldnote.slice(0, index).length
        var endstr = oldnote.slice(endindex)
        newnote = oldnote.slice(0, index) + this.inputNote + endstr
        const file = new File([], '')
        const formData = new FormData()
        formData.append('uploadFile', file)
        formData.append('id', this.commentFileId)
        formData.append('note', newnote)
        updateFile(formData, (e) => {}).then((response) => {
          if (this.emailChecked) {
            this.sendEmail(this.commentFileInfo.uid)
          }
          this.reloadSelectData()
        })
        setTimeout(() => {
          // loading.close()
          localStorage.setItem('lastpage', this.$refs.childPagination.currentPage)
          this.inputNote = ''
          setTimeout(() => {
            this.$refs.childPagination.currentPage = (localStorage.getItem('lastpage') - 0) || 1
            this.$refs.childPagination.handleCurrentChange(this.$refs.childPagination.currentPage)
            localStorage.removeItem('lastpage')
          }, 100)
        }, 300)
      }
    },
    handleGetComment(row) {
      this.selectedUid = row.uid
      this.selectedTeacherIndex = this.studentLists.findIndex(itemA => itemA.student.findIndex(itemB => itemB.id === row.uid) !== -1)
      // this.pdfLoading = true
      setTimeout(() => {
        this.getCommentFlag = true
        this.handleRead(row)
        this.drawerVisible = true
        this.commentFileId = row.id
        this.getCommentFileInfo()
      }, 100)
    },
    getUsers() {
      // console.log('getUsers')
      if (this.curRole) {
        const conditionData = {
          'userCondition': this.userCondition,
          'currentPage': 1,
          'pageSize': 100
        }
        this.$store.dispatch('users/getSelectedUsers', conditionData).then((res) => {
          this.vmUserList = res
          for (let i = 0; i < this.$store.getters.users.rows ? this.$store.getters.users.rows.length : 0; i++) {
            if (this.$store.getters.users.rows[i].roleszh.includes('博士研究生') || this.$store.getters.users.rows[i].roleszh.includes('硕士研究生')) {
              var user = {
                id: this.$store.getters.users.rows[i].id,
                name: this.$store.getters.users.rows[i].name
              }
              this.userList.push(user)
            }
          }
          const newArr = this.vmUserList.filter((item, index) => {
            item.roleszh.includes('博士研究生') || item.roleszh.includes('硕士研究生')
          })
          this.vmUserList = newArr
        }).catch(() => {
        })
      }
    },
    getLastTask() {
      getUploadTask(3).then((response) => {
        this.defaultDate1 = response.data[0].start
        this.defaultDate2 = response.data[0].end
      })
    },
    getDefaultUsers() {
      // console.log('getDefaultUsers')
      if (this.curRole) {
        const defaultCondition = {
          uid: '',
          type: '两周小结',
          uploadTime: this.getMyTime(this.defaultDate1),
          uploadTime2: this.getMyTime(this.defaultDate2 + 1000 * 60 * 60 * 24 * 7)
        }
        const conditionData = {
          'fileCondition': defaultCondition,
          'currentPage': this.$refs.childPagination.currentPage,
          // 'pageSize': this.$refs.childPagination.pageSize
          'pageSize': 100
        }
        this.$store.dispatch('files/getFiles', conditionData).then((res) => {
          // console.log('lastTaskList', res)
          this.lastTaskList = res
          this.setDefaultNote()
          this.finishDegree = (this.lastTaskList.length / this.vmUserList.length).toFixed(2) * 100
          if (this.finishDegree >= 100) {
            this.finishDegree = (this.vmUserList.length / this.vmUserList.length).toFixed(2) * 100
          }
          this.tableData2 = (this.$store.state.files.selectFilesInfo.rows)
          for (var i = 0; i < this.tableData2.length; i++) {
            if (this.timeToTimestamp(this.tableData2[i].uploadTime) > this.defaultDate2) {
              this.tableData2[i].flag = '已补交'
              this.almostTaskLists.push(this.tableData2[i].uid)
            } else {
              this.tableData2[i].flag = '已提交'
              this.doneTaskLists.push(this.tableData2[i].uid)
              if (this.tableData2[i].uid === this.$store.state.user.id) {
                this.updateFlag = true
              }
            }
          }
          const newArr1 = new Set(this.doneTaskLists)
          this.doneTaskLists = Array.from(newArr1)
          const newArr2 = new Set(this.almostTaskLists)
          this.almostTaskLists = Array.from(newArr2)
          const newArr3 = this.doneTaskLists.concat(this.almostTaskLists)
          for (i = 0; i < this.vmUserList.length; i++) {
            var k = 0
            for (var j = 0; j < newArr3.length; j++) {
              if (this.vmUserList[i].id === newArr3[j]) {
                k = 1
              }
            }
            if (k === 0) {
              this.tableData2.push({
                uidzh: this.vmUserList[i].name,
                flag: '未提交'
              })
              this.noneTaskLists.push(this.vmUserList[i].id)
            }
          }
        }).catch(() => {
        })
      }
    },
    handleSelectButton() {
      const arr = this.selectFileCondition.supervisor ? this.selectFileCondition.supervisor : []
      if (this.selectFileCondition.uid !== '' && arr.length !== 0 && arr.indexOf(this.toUserSupervisor(this.selectFileCondition.uid)) === -1) {
        this.$message({
          dangerouslyUseHTMLString: true,
          message: '<strong><font color="red">姓名</font></strong>与<strong><font color="red">导师组</font></strong>存在冲突，无法查询',
          type: 'info'
        })
      } else {
        // this.tableData = []
        this.tableLoading = true
        setTimeout(() => {
          this.handleSelect()
          this.tableLoading = false
        }, 500)
      }
    },
    handleSelect() {
      this.paginationSwitch = true
      if (this.curRole.includes('doctor') || this.curRole.includes('master')) {
        this.selectFileCondition.uid = this.$store.state.user.id
      }
      if (this.$refs.childDatePicker2.value2 === null) {
        this.selectFileCondition.uploadTime = ''
        this.selectFileCondition.uploadTime2 = ''
      } else {
        if (this.$refs.childDatePicker2.getTimeArr()[0] === undefined || JSON.stringify(this.$refs.childDatePicker2.getTimeArr()[0]) === '{}') {
          this.selectFileCondition.uploadTime = ''
          this.selectFileCondition.uploadTime2 = ''
        } else {
          this.selectFileCondition.uploadTime = this.getMyTime((this.$refs.childDatePicker2.getTimeArr())[0])
          this.selectFileCondition.uploadTime2 = this.getMyTime((this.$refs.childDatePicker2.getTimeArr())[1] + 1000 * 60 * 60 * 24 * 7)
        }
      }
      const conditionData = {
        'fileCondition': this.selectFileCondition,
        'currentPage': this.$refs.childPagination.currentPage,
        'pageSize': this.$refs.childPagination.pageSize
      }
      this.$store.dispatch('files/getFiles', conditionData).then(() => {
        if (this.$store.state.files.selectFilesInfo.rows !== null) {
          this.tableData = this.$store.state.files.selectFilesInfo.rows ? this.$store.state.files.selectFilesInfo.rows : []
          this.initSortTable()
          this.$refs.childPagination.totalCount = this.$store.state.files.selectFilesInfo.totalCount
        } else {
          this.tableData = []
          this.$refs.childPagination.totalCount = 0
        }
      }).catch(() => {
      })
    },
    handleDefaultSelect() {
      // console.log('handleDefaultSelect')
      if (this.$route.query.indexData) {
        getFilesByIds([parseInt(this.$route.query.indexData)]).then(res => {
          this.tableData = res.data
          this.initSortTable()
          this.$refs.childPagination.totalCount = res.data.length
          this.handleGetComment(res.data[0])
        })
      } else {
        if (this.curRole.includes('doctor') || this.curRole.includes('master')) {
          this.selectFileCondition.uid = this.$store.state.user.id
        }
        this.selectFileCondition.uploadTime = this.getMyTime(this.defaultDate1)
        this.selectFileCondition.uploadTime2 = this.getMyTime(this.defaultDate2 + 1000 * 60 * 60 * 24 * 7)
        const conditionData = {
          'fileCondition': this.selectFileCondition,
          'currentPage': (localStorage.getItem('lastpage') - 0) ? (localStorage.getItem('lastpage') - 0) : this.$refs.childPagination.currentPage,
          'pageSize': this.$refs.childPagination.pageSize
        }
        this.$store.dispatch('files/getFiles', conditionData).then(() => {
          if (this.$store.state.files.selectFilesInfo.rows !== null) {
            this.tableData = this.$store.state.files.selectFilesInfo.rows ? this.$store.state.files.selectFilesInfo.rows : []
            this.initSortTable()
            this.$refs.childPagination.totalCount = this.$store.state.files.selectFilesInfo.totalCount
          } else {
            this.tableData = []
            this.$refs.childPagination.totalCount = 0
          }
        }).catch(() => {
        })
      }
    },
    sendEmail(data) {
      var userId = -1
      // console.log('qwe', this.vmUserList)
      for (var i = 0; i < this.vmUserList.length; i++) {
        if (this.vmUserList[i].id === data) {
          userId = i
        }
      }
      if (userId !== -1) {
        const emailData = {
          'to': this.vmUserList[userId].email,
          'toName': this.vmUserList[userId].name,
          'subject': '您的两周小结被评阅了',
          'reviewer': this.$store.getters.name
        }
        sendWeekSummaryReviewMail(emailData)
      }
    },
    handleReturn() {
      // console.log(this.$store.getters.name)
      // console.log(this.vmUserList)
      var userId = -1
      for (var i = 0; i < this.vmUserList.length; i++) {
        if (this.vmUserList[i].id === this.commentFileInfo.uid) {
          userId = i
        }
      }
      if (userId !== -1) {
        const emailData = {
          'to': this.vmUserList[userId].email,
          'toName': this.vmUserList[userId].name,
          'subject': '两周小结退回通知',
          // 'subject': this.returnNote,
          'reviewer': this.$store.getters.name,
          'content': this.returnNote
        }
        sendWeekSummaryReturnMail(emailData)
      }
    },
    testButton() {
      this.childDatePicker2Key += 1
      // this.$forceUpdate()
      // console.log(this.setDefaultNote())
    },
    setProgressText() {
      const arr = this.lastTaskList ? this.lastTaskList : []
      const newArr0 = arr.filter(item => item.flag !== '未提交')
      return () => {
        // return '已提交：' + newArr0.length + '人 ，总人数：' + this.allStudentsList.length + '人'
        // return (newArr0.length / this.allStudentsList.length).toFixed(4) * 100 + '%'
        return newArr0.length + '/' + this.vmUserList.length
      }
    },
    getProgressItem() {
      // console.log(this.allStudentsList)
      const arr = this.lastTaskList ? this.lastTaskList : []
      const newArr0 = arr.filter(item => item.flag !== '未提交')
      return '已提交：' + newArr0.length + '人，总人数：' + this.vmUserList.length + '人'
    },
    setProgressStatus() {
      if (this.finishDegree >= 100) {
        return 'success'
      }
    },
    doneTaskName(value) {
      for (var i = 0; i < this.vmUserList.length; i++) {
        if (this.vmUserList[i].id === value) {
          return this.vmUserList[i].name
        }
      }
      return '未显示'
    },
    almostTaskName(value) {
      for (var i = 0; i < this.vmUserList.length; i++) {
        if (this.vmUserList[i].id === value) {
          return this.vmUserList[i].name
        }
      }
      return '未显示'
    },
    noneTaskName(value) {
      for (var i = 0; i < this.vmUserList.length; i++) {
        if (this.vmUserList[i].id === value) {
          return this.vmUserList[i].name
        }
      }
      return '未显示'
    },
    getCommentFileInfo() {
      if (this.$route.query.indexData) {
        getFilesByIds([parseInt(this.$route.query.indexData)]).then(res => {
          this.commentFileInfo = res.data[0]
          const conditionData = {
            'fid': res.data[0].id
          }
          getChatRoom(conditionData).then((response) => {
            this.currentComments = response.data
          })
        })
        return ''
      } else {
        if (this.$store.state.files.selectFilesInfo.rows) {
          const commentFileInfoList = this.$store.state.files.selectFilesInfo.rows
          const arr = commentFileInfoList.filter(item => item.id === this.commentFileId)
          this.commentFileInfo = arr[0]
        }
        const conditionData = {
          'fid': this.commentFileInfo.id
        }
        getChatRoom(conditionData).then((response) => {
          this.currentComments = response.data
        })
        return ''
      }
    },
    sortNote(a, b) {
      if (this.getInputNote(a.note) > this.getInputNote(b.note)) {
      // if (a > b) {
        return -1
      }
      // return a.note - b.note
    },
    sortTest(a, b) {
      // if (this.getInputNote(a.note) > this.getInputNote(b.note)) {
      // // if (a > b) {
      //   return -1
      // }
      return a - b
    },
    getInputNote(fileNote) {
      if (fileNote === undefined || fileNote === '' || fileNote === this.checkBlankNote(fileNote)) {
        return ''
      } else {
        var index = fileNote.indexOf(this.$store.state.user.name + '：') + this.$store.state.user.name.length + 1
        var endindex = fileNote.slice(index).indexOf('@') + fileNote.slice(0, index).length
        var inputNote = fileNote.slice(index, endindex)
        return inputNote
      }
    },
    getAllNote(fileNote) {
      if (fileNote === undefined || fileNote === '') {
        return ''
      } else {
        var strArr = fileNote.split('@').filter(el => {
          return el !== null && el !== ''
        })
        // var k = 0
        // for (var i = 0; i < strArr.length; i++) {
        //   if (strArr[i].charAt(strArr[i].length - 1) === '：') {
        //     k++
        //   }
        // }
        // if (k === strArr.length) {
        //   return ''
        // }
        var allNote = ''
        for (var i = 0; i < strArr.length; i++) {
          allNote += strArr[i]
          if (i !== strArr.length - 1) {
            allNote += ' | '
          }
        }
        return allNote
      }
    },
    setDefaultNote() {
      this.defaultStr = '@'
      // ???
      // var teacherArr = this.vmUserList.filter(items => items.roleszh === '教师')
      // console.log(this.studentLists)
      var teacherArr = this.studentLists
      for (var i = 0; i < teacherArr.length; i++) {
        this.defaultStr += teacherArr[i].teacher.name + '：@'
      }
      // console.log(this.defaultStr)
      return this.defaultStr
    },
    smartSelect() {
      if (this.paginationSwitch) {
        this.handleSelect()
      } else {
        this.handleDefaultSelect()
      }
    },
    statistics() {
      this.statisticsVisible = true
      // getUploadTask(100).then((response) => {
      //   const taskList = response.data
      //   console.log(taskList)
      // })
      const curTime = new Date()
      var start = ''
      var end = ''
      var nowYear = curTime.getYear()
      nowYear += (nowYear < 2000) ? 1900 : 0
      var nowMonth = curTime.getMonth()
      if (nowMonth >= 1 && nowMonth <= 7) {
        start = new Date(nowYear, 1, 1)
        end = new Date(nowYear, 7, 1)
      } else {
        start = new Date(nowYear - 1, 8, 1)
        end = new Date(nowYear, 2, 1)
      }
      const conditionData = {
        uploadTime: this.getMyTime(start),
        uploadTime2: this.getMyTime(end)
      }
      getStatistics(conditionData).then((response) => {
        this.statisticsData = response.data
      })
      // var allTaskList = []
      // getUploadTask(3).then((response) => {
      //   allTaskList.push({
      //     start: response.data.start,
      //     end: response.data.end,
      //     deadline: response.data.deadline
      //   })
      //   allTaskList['name'] = response.data.start
      //   // allTaskList[1] = response.data.end
      //   // allTaskList[2] = response.data.deadline
      // })
      // console.log(allTaskList)
    },
    printStatistics(teacher, index) {
      this.exportExcel(teacher, index)
    },
    toUserSupervisor(uid) {
      const userArr = this.vmUserList ? this.vmUserList : []
      for (var i = 0; i < userArr.length; i++) {
        if (this.vmUserList[i].id === uid) {
          return this.vmUserList[i].supervisor
        }
      }
      return ''
    },
    toUserSupervisorName(uid) {
      for (let i = 0; i < this.studentLists.length; i++) {
        for (let j = 0; j < this.studentLists[i].student.length; j++) {
          if (this.studentLists[i].student[j].id === uid) {
            return this.studentLists[i].teacher.username + this.studentLists[i].teacher.name
          }
        }
      }
      return ''
    },
    copy(data) {
      var url = data
      var oInput = document.createElement('input')
      oInput.value = url
      document.body.appendChild(oInput)
      oInput.select()
      document.execCommand('Copy')
      this.$message({
        message: '已复制至剪贴板',
        type: 'success'
      })
      oInput.remove()
    },
    handleCopyCard() {
      this.copy(this.note)
    },
    // initScroll() {
    //   // setTimeout(() => {
    //     this.scrollInit1()
    //     this.scrollInit2()
    //     this.scrollInit3()
    //   // }, 300)
    // },
    scrollInit1() {
      const scrollDiv = document.getElementById('nav1')
      scrollDiv.addEventListener('mousewheel', handler, false)
      function handler(event) {
        const detail = event.wheelDelta || event.detail
        const moveForwardStep = 1
        const moveBackStep = -1
        let step = 0
        if (detail < 0) {
          step = moveForwardStep * 100
        } else {
          step = moveBackStep * 100
        }
        scrollDiv.scrollLeft += step
      }
    },
    scrollInit2() {
      const scrollDiv = document.getElementById('nav2')
      scrollDiv.addEventListener('mousewheel', handler, false)
      function handler(event) {
        const detail = event.wheelDelta || event.detail
        const moveForwardStep = 1
        const moveBackStep = -1
        let step = 0
        if (detail < 0) {
          step = moveForwardStep * 100
        } else {
          step = moveBackStep * 100
        }
        scrollDiv.scrollLeft += step
      }
    },
    scrollInit3() {
      const scrollDiv = document.getElementById('nav3')
      scrollDiv.addEventListener('mousewheel', handler, false)
      function handler(event) {
        const detail = event.wheelDelta || event.detail
        const moveForwardStep = 1
        const moveBackStep = -1
        let step = 0
        if (detail < 0) {
          step = moveForwardStep * 100
        } else {
          step = moveBackStep * 100
        }
        scrollDiv.scrollLeft += step
      }
    },
    checkBlankNote(fileNote) {
      var index = fileNote.indexOf(this.$store.state.user.name + '：') + this.$store.state.user.name.length + 1
      var endindex = fileNote.slice(index).indexOf('@') + fileNote.slice(0, index).length
      var inputNote = fileNote.slice(index, endindex)
      if (inputNote === undefined || inputNote === '') {
        return ''
      } else {
        return inputNote
      }
    },
    showNoteTips(obj, row) {
      const TemporaryTag = document.createElement('span')
      TemporaryTag.innerText = row.note
      TemporaryTag.className = 'getTextWidth'
      document.querySelector('body').appendChild(TemporaryTag)
      const currentWidth = document.querySelector('.getTextWidth').offsetWidth
      document.querySelector('.getTextWidth').remove()
      const cellWidth = obj.target.offsetWidth
      currentWidth <= (2 * cellWidth) ? row.showTooltip = false : row.showTooltip = true
    },
    tableRowClassName({ row, rowIndex }) {
      const doneArr = this.lastTaskList.filter(items => items.flag === '已提交' || items.flag === '已补交')
      for (var i = 0; i < doneArr.length; i++) {
        if (row.id === doneArr[i].id) {
          return 'success-row'
        }
      }
      return ''
    },
    getTimePart(start, end) {
      return this.getMyTime3(start) + '至' + this.getMyTime3(end)
    },
    selectTeacher(index) {
      this.selectedTeacherIndex = index
    },
    getButtonGroupType(teacher, index) {
      if (this.selectedTeacherIndex === index) {
        return 'primary'
      } else return ''
    },
    // chatRoom
    toUserName(uid) {
      if (uid) {
        const userArr = this.$store.getters.users
        for (var i = 0; i < userArr.length; i++) {
          if (userArr[i].id === uid) {
            return userArr[i].name
          }
        }
        return '缓冲中'
      } else {
        return ''
      }
    },
    toNameList(uidList) {
      if (uidList.length === 0) {
        return '全部可见'
      } else if (uidList.length) {
        var userNameArr = []
        for (let i = 0; i < uidList.length; i++) {
          userNameArr.push(this.toUserName(parseInt(uidList[i])))
        }
        return userNameArr
      } else {
        return ''
      }
    },
    toUserAvatar(uid) {
      if (uid) {
        const userArr = this.$store.getters.users
        for (var i = 0; i < userArr.length; i++) {
          if (userArr[i].id === uid) {
            return userArr[i].avatar
          }
        }
        return this.anonymityAvatar
      } else {
        return ''
      }
    },
    isAuthor(uid) {
      if (this.$store.getters.roles.includes('admin')) {
        return true
      } else if (uid === this.$store.getters.id) {
        return true
      } else {
        return false
      }
    },
    getAnonymityName() {
      var anonymityName = baiJiaXing[Math.floor((Math.random() * baiJiaXing.length))] + tianGan[Math.floor((Math.random() * tianGan.length))] + diZhi[Math.floor((Math.random() * diZhi.length))]
      return anonymityName
    },
    obtain() {
    },
    lose(m) {
      // m.display = false
      // this.firstComments = ''
      // this.childComments = ''
    },
    submit() {
      this.currentDate = new Date() // 获取当前时间年月日', '时分秒
      const conditionData = {
        'uid': this.$store.getters.id,
        'fid': this.commentFileInfo.id,
        'date': this.getMyTime(this.currentDate),
        'content': this.firstComments,
        // 'state': 0,
        'anonymity': 0,
        'anonymityName': this.getAnonymityName(),
        'visibleString': 'all'
      }
      saveChatRoom(conditionData).then((response) => {
        this.getCurrentChatRoom(this.commentFileInfo.id)
      })
      this.firstComments = ''
    },
    findFather(id) {

    },
    comment_input(m) {
      this.editCommentFlag = false
      // console.log(this.currentComments)
      for (let i = 0; i < this.currentComments.length; i++) {
        if (this.currentComments[i] !== m) {
          this.currentComments[i].replyDisplay = false
        }
        for (let j = 0; j < this.currentComments[i].sons.length; j++) {
          if (this.currentComments[i].sons[j] !== m) {
            this.currentComments[i].sons[j].replyDisplay = false
          }
        }
      }
      m.replyDisplay = !m.replyDisplay
    },
    comment_edit(m) {
      this.editCommentForm = {
        'id': m.id,
        'uid': m.uid,
        'tid': m.tid,
        'fid': m.fid,
        'date': m.date,
        'content': m.content,
        'anonymity': m.anonymity,
        'anonymityName': m.anonymityName,
        'visibleFlag': m.visibleString !== 'all',
        'visibleSelect': m.visibleList,
        'visibleMap': m.visibleList.map(id => this.teacherLists.find(item => item.id === id) ? [this.teacherLists.length, this.teacherLists.findIndex(item => item.id === id)] : [this.teacherLists.findIndex(item => item.id === this.$store.getters.users.find(item => item.id === id).supervisor), this.$store.getters.users.find(item => item.id === id).roleId === 3 ? 2 : this.$store.getters.users.find(item => item.id === id).roleId === 4 ? 1 : 2, id])
      }
      this.editCommentFlag = true
    },
    edit() {
      this.editCommentForm.visibleSelect = this.editCommentForm.visibleMap.slice().map(x => x[2])
      this.currentDate = new Date() // 获取当前时间年月日', '时分秒
      const conditionData = {
        'id': this.editCommentForm.id,
        'uid': this.editCommentForm.uid,
        'tid': this.editCommentForm.tid,
        'fid': this.editCommentForm.fid,
        'date': this.editCommentForm.date,
        'content': this.editCommentForm.content,
        // 'state': 0,
        'anonymity': 0,
        'anonymityName': this.editCommentForm.anonymityName,
        'visibleString': 'all'
      }
      updateChatRoom(conditionData).then((response) => {
        this.getCurrentChatRoom(this.editCommentForm.fid)
      })
      // const sons = this.currentComments.find(item => item.id === this.editCommentForm.id).sons
      // for (let i = 0; i < sons.length; i++) {
      //   const conditionSonsData = {
      //     'id': sons[i].id,
      //     'tid': this.editCommentForm.tid
      //   }
      //   updateChatRoom(conditionSonsData).then((response) => {
      //   })
      // }
      this.editCommentFlag = false
      // this.firstComments = ''
    },
    comment_delete(data, n) {
      var sonsArr = n === '父级' ? [] : this.currentComments.find(item => item.id === data.toId || item.sons.findIndex(itemB => itemB.id === data.toId) !== -1)
      this.$confirm('此操作将删除此回复，该操作无法撤销，是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const ids = []
        if (n === '父级') {
          for (let i = 0; i < data.sons.length; i++) {
            ids.push(data.sons[i].id)
          }
          ids.push(data.id)
        } else {
          ids.push(data.id)
          for (let i = 0; i < sonsArr.sons.length; i++) {
            // sonsArr.sons[i].toId如果在ids中
            if (ids.findIndex(item => item === sonsArr.sons[i].toId) !== -1) {
              ids.push(sonsArr.sons[i].id)
            }
          }
        }
        // console.log('ids', ids)
        deleteChatRoom(ids).then((response) => {
          this.getCurrentChatRoom(this.commentFileInfo.id)
        })
      }).catch(() => {
      })
      // console.log(121)
      // // 当前评论的用户id和当前登录的用户id相同时则可删除该条评论
      // // this.$set(this.currentComments[i].sons[j], "delete", false);
      // console.log(m)
      // console.log(n) // 父级 或者 子级
    },
    reply_submit(m, n) {
      const conditionChatData = {
      }
      // this.currentComments = []
      var flag = false
      getChatRoom(conditionChatData).then((response) => {
        if (response.data.findIndex(item => item.id === m.id) === -1) {
          for (let i = 0; i < response.data.length; i++) {
            if (response.data[i].sons.findIndex(item_son => item_son.id === m.id) !== -1) {
              const conditionData = {
                'uid': this.$store.getters.id,
                'tid': m.tid,
                'fid': m.fid,
                'date': this.getMyTime(this.currentDate),
                // 'toId': n === '父级' ? m.id : m.toId,
                'toId': m.id,
                'toUid': m.uid,
                'content': this.childComments,
                'anonymity': 0,
                'anonymityName': this.getAnonymityName(),
                'visibleString': 'all'
              }
              saveChatRoom(conditionData).then((response) => {
                this.getCurrentChatRoom(this.commentFileInfo.id)
              })
              this.replyId = m.id
              this.firstComments = ''
              this.childComments = ''
              m.replyDisplay = false
              flag = false
              break
            }
            flag = true
          }
          if (flag) {
            this.$message({
              message: '找不到原讨论或原讨论已删除，此评论/回复发布失败！请点击左侧指定话题并重试。',
              type: 'danger'
            })
          }
        } else {
          this.currentDate = new Date()
          const conditionData = {
            'uid': this.$store.getters.id,
            'tid': m.tid,
            'fid': m.fid,
            'date': this.getMyTime(this.currentDate),
            // 'toId': n === '父级' ? m.id : m.toId,
            'toId': m.id,
            'toUid': m.uid,
            'content': this.childComments,
            'anonymity': 0,
            'anonymityName': this.getAnonymityName(),
            'visibleString': 'all'
          }
          saveChatRoom(conditionData).then((response) => {
            this.getCurrentChatRoom(this.commentFileInfo.id)
          })
          this.replyId = m.id
          this.firstComments = ''
          this.childComments = ''
          m.replyDisplay = false
        }
      })
    },
    handleFileRemove(file, fileList) {
      this.uploadFile = null
    }
  }
}
</script>

<style>
  .el-drawer__header {
      -webkit-box-align: center;
      -ms-flex-align: center;
      align-items: center;
      color: #72767b;
      display: -webkit-box;
      display: -ms-flexbox;
      display: flex;
      margin-bottom: -10px;
      padding: 5px;
  }

  .el-table .warning-row {
    background: oldlace;
  }

  .el-table .success-row {
    background: #e6f5df;
  }
  /* .el-divider--horizontal {
    margin: 0;
  } */
</style>

<style scoped>
  .el-drawer.rtl {
    background: #f7f7f7;
  }

  .el-drawer__header {
    height: 20px !important;
    color: #333;
    font-size: 30px;
  }

  body,html {
    background: #f7f7f7;
    color: #333;
  }

  .notify-weeksummary {
    width: 400px;
  }

  .el-drawer__body {
      overflow: auto;
  }

  .el-drawer__container ::-webkit-scrollbar{
    display: none;
  }

  .mydivider {
    margin: 0;
  }

  .divider1 {
    left:20px;
    top:5px;
    position:absolute;
    width: 94.3%;
    background-color: #b6d7fb;
    height: 2px;
  }

  .divider20 {
    left:20px;
    bottom:50px;
    position:absolute;
    width: 50%;
    background-color: #b6d7fb;
    height: 2px;
  }

  .divider21 {
    right:20px;
    bottom:50px;
    position:absolute;
    width: 50%;
    background-color: #b6d7fb;
    height: 2px;
  }

  .divider3 {
    right:500px;
    position:absolute;
    width: 4px;
    background-color: #b6d7fb;
    height: 75%;
  }

  .search{
    margin-left: 20px;
    margin-top: 10px;
  }
  .upload{
    text-align:center;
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
    display: flex;
    height: 200px;
    width: 720px;
  }

  .box-card-small {
    line-height: 38px;
    height: 200px;
    width: 550px;
  }

  .box-card-tiny0 {
    position: fixed;
    right: 30px;
    top: 10%;
    line-height: 40px;
    font-size: 14px;
    height: 300px;
    width: 450px;
  }

  .box-card-tiny1 {
    position: fixed;
    right: 30px;
    top: 45%;
    font-size: 14px;
    min-height: 300px;
    /* height: 370px; */
    width: 450px;
  }

  .box-card-tiny2 {
    cursor: pointer;
    text-align: left;
    overflow-y: auto;
    font-size: 14px;
    height: 220px;
    width: 100%;
  }

  .el-card:hover{
    /* cursor:pointer; */
    box-shadow: 0 1px 10px rgba(0, 0, 0, .4);
    border-color: #ccc;
    transition: all .2s ease-in-out;
  }

  .el-progress{
    width:100%;
  }

  .row-ellipsis{
    white-space: nowrap;   /*强制文字在一行文本框内*/
  }

  .fade-enter-active{
      transition: all 0.2s;
      transition-delay: 0.2s;
    }

  .fade-leave-active{
    transition: all 0.2s;
  }

  .fade-enter, .fade-leave-active{
      opacity: 0;
  }

  .fade2-enter-active{
      transition: all 0.2s;
      transition-delay: 0.2s;
    }

  .fade2-leave-active{
    transition: all 0.2s;
  }

  .fade2-enter, .fade2-leave-active{
      opacity: 0;
  }

  .myNote{
    display:-webkit-box;
    text-overflow:ellipsis;
    overflow:hidden;
    -webkit-line-clamp: 2;
    -webkit-box-orient:vertical;
  }

  /* 以下为了解决dialog过渡动画的闪动bug */
  /* https://blog.csdn.net/fly_du_/article/details/88721596 */
  /* .el-dialog__wrapper {
    transition-duration: 0.3s;
  }
  .dialog-fade-enter-active{
    transition-duration: 0.3s !important;
    animation: none !important;
  }
  .dialog-fade-leave-active {
    transition-duration: 0.3s !important;
    animation: none !important;
  } */

  .dialog-fade-enter-active .el-dialog,
  .dialog-fade-leave-active .el-dialog{
    animation-fill-mode: forwards;
  }

  .dialog-fade-enter-active .el-dialog{
    animation-duration: 0.3s;
    animation-name: anim-open;
    animation-timing-function: cubic-bezier(0.6,0,0.4,1);
  }

  .dialog-fade-leave-active .el-dialog{
    animation-duration: 0.3s;
    animation-name: anim-close;
  }

  @keyframes anim-open {
    0% { opacity: 0;  transform: scale3d(0, 0, 1); }
    100% { opacity: 1; transform: scale3d(1, 1, 1); }
  }

  @keyframes anim-close {
    0% { opacity: 1; }
    100% { opacity: 0; transform: scale3d(0.5, 0.5, 1); }
  }

   /* 滚动条样式 */
    ::-webkit-scrollbar{
    width: 5px;
    height: 5px;
  }
  ::-webkit-scrollbar-thumb{
    border-radius: 1em;
    background-color: rgba(50,50,50,.3);
  }
  ::-webkit-scrollbar-track{
    border-radius: 1em;
    background-color: rgba(50,50,50,.1);
  }

  .el-tag{
    white-space: normal;
    height: auto;
  }

  .el-card:hover {
    /* cursor:pointer; */
    box-shadow: 0 1px 10px rgba(0, 0, 0, .4);
    border-color: #ccc;
    transition: all .2s ease-in-out;
  }
 /* 评论框 */
  .head {
    margin-top: 15px;
   /* position: relative; */
    height: 75px;
    border-radius: 5px;
  }
  .head img {
    width: 55px;
    height: 55px;
    border-radius: 50%;
   /* position: absolute; */
    margin-top: 10px;
   /* left: 13px; */
  }
 /* 评论框 */
  .head input {
    height: 45px;
    border-radius: 5px;
    outline: none;
    width: 100%;
    font-size: 14px;
   /* padding: 0 20px; */
    border: 2px solid skyblue;
  }
 /* 发布评论按钮 */
  .head button {
    width: 100px;
    height: 40px;
   /* border: 0; */
   /* border-radius: 5px; */
    font-size: 14px;
   /* font-weight: 500; */
   /* color: #fff; */
   /* background-color: rgb(118, 211, 248); */
    cursor: pointer;
   /* letter-spacing: 2px; */
  }
 /* 评论内容区域 */
  .content .first {
   /* display: flex; */
    width: 95%;
    position: relative;
    padding: 10px 10px 0px 0;
    text-align: left;
  }
  .first .first-img {
    flex: 1;
    text-align: center;
    margin-top: 10px;
  }
  .first img {
    margin-top: 12px;
    margin-left: 10px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
  }
  .first-username {
    padding-left: 5px;
    color: #504f4f;
  }
  .second-username {
    padding-left: 15px;
    color: #504f4f;
  }
  .first-content {
    flex: 9;
  }
  .first-time {
    padding-left: 5px;
    color: #767575;
  }
  .second-time {
    padding-left: 15px;
    color: #767575;
  }
  .first-comment {
    /* margin-top: 5px; */
    padding-left: 5px;
    padding-bottom: 5px;
    position: static;
    line-height: 1.5;
  }
  .second-comment {
    /* margin-top: 5px; */
    padding-left: 15px;
    padding-bottom: 5px;
    position: static;
    line-height: 1.5;
  }
  /* 右边点赞和评论 */
  .first-right,
  .second-right {
    position: absolute;
    right: 1%;
    top: 10px;
  }
  .first-right button,
  .second-right button {
    padding: 8px 12px 8px 12px;
  }
  .first-right span,
  .second-right span {
    margin-right: 20px;
    cursor: pointer;
  }
 /* 删除评论 */
  .delete:hover {
    color: red;
  }
  .comments:hover {
    color: red;
  }
 /* 评论字体图标 */
  .comments::before {
   /* 想使用的icon的十六制编码，去掉&#x之后的 */
   /* 必须加 */
   /* font-family: "iconfont"; */
    margin-right: 4px;
    font-size: 14px;
  }
 /* 点赞字体图标 */
  .praise::before {
   /* 想使用的icon的十六制编码，去掉&#x之后的 */
   /* content: "\ec7f"; */
   /* 必须加 */
   /* font-family: "iconfont"; */
    margin-right: 4px;
    font-size: 14px;
  }
  .second {
    background-color: #f3f3f3;
    margin-top: 10px;
  }
  .second li {
    padding: 10px 10px 10px 0;
    border-bottom: 1px solid rgb(237, 237, 237);
  }
  .second .top {
    display: flex;
    position: relative;
  }
  .second-img {
    flex: 1;
    text-align: center;
    margin-top: 10px;
  }
  .to_reply {
    color: rgb(106, 106, 106);
  }
  .second-content {
    flex: 9;
  }
  .second .reply_li {
    margin-left: 70px;
  }
 /* 评论框 */
  .reply-comment {
    margin: 0 0 0 10;
  }
  .reply-comment input {
    height: 40px;
    border-radius: 5px;
    outline: none;
    width: 100%;
    font-size: 14px;
    padding: 0 20px;
   /* border: 2px solid #f8f8f8; */
    border: 2px solid skyblue;
  }
 /* 发布评论按钮 */
  .reply-comment button {
    width: 100px;
    height: 40px;
   /* border: 0; */
   /* border-radius: 5px; */
    font-size: 14px;
   /* font-weight: 200; */
   /* color: #fff; */
   /* background-color: rgb(118, 211, 248); */
    cursor: pointer;
   /* letter-spacing: 2px; */
    margin-left: 20px;
  }
 /* 评论点赞颜色 */
  .comment-like {
    color: red;
  }
  .el-table-filter {
    max-height: 540px;
    overflow-y: auto;
  }

  ::v-deep .el-collapse-item__content {
    padding-bottom: 10px;
    line-height: 1.769230769230769;
  }
</style>
