<template>
  <div class="app">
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
    <!-- 添加研讨会信息对话框 -->
    <el-dialog title="添加研讨会信息" :visible.sync="addSeminarVisible" width="700px" :before-close="handleClose">
      <el-form :model="seminarForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="11">
            <el-form-item label="汇报人">
              <el-select v-if="curRole.includes('admin') || curRole.includes('teacher')" v-model="seminarForm.uid" filterable :placeholder="toUserName(seminarForm.uid)">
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
                <!-- <el-option v-for="item in this.$store.state.users.selectUsersInfo.rows" :key="item.id" :label="item.name" :value="item.id" /> -->
              </el-select>
              <el-select v-if="!curRole.includes('admin') && !curRole.includes('teacher')" v-model="seminarForm.uid" :placeholder="toUserName(seminarForm.uid)" :disabled="true">
                <el-option v-for="item in this.$store.state.users.selectUsersInfo.rows" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="汇报日期">
              <el-date-picker
                v-if="curRole.includes('admin') || curRole.includes('teacher')"
                v-model="seminarForm.date"
                style="width: 240px"
                type="datetime"
                placeholder="选择日期时间"
              />
              <el-date-picker
                v-if="!curRole.includes('admin') && !curRole.includes('teacher')"
                v-model="seminarForm.date"
                style="width: 240px"
                type="datetime"
                placeholder="选择日期时间"
                :disabled="true"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="标题">
          <el-row>
            <el-col :span="23">
              <el-input v-if="!curData.title" v-model="seminarForm.title" placeholder="请填写汇报标题" />
              <el-input v-if="curData.title" v-model="seminarForm.title" />
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item label="提纲">
          <div>
            <el-row v-for="(item,index) in seminarForm.outline" :key="item.id">
              <el-col :span="20">
                <el-input
                  v-model="item.data"
                  type="input"
                  placeholder="请填写汇报提纲"
                />
              </el-col>
              <el-col :span="4" style="float:right">
                <el-button v-if="index !== 0" type="danger" plain @click="deleteOutline(item,index)">删除</el-button>
                <el-button v-if="index === 0" type="primary" plain @click="addOutline">增加</el-button>
              </el-col>
            </el-row>
          </div>
        </el-form-item>
      </el-form>
      <el-upload
        ref="upload"
        class="upload"
        action="none"
        :limit="1"
        :auto-upload="false"
        :on-change="checkType"
        :on-exceed="exceed"
        :before-remove="beforeRemove"
        :file-list="fileList"
        accept=".pdf, .ppx, .pptx"
        drag
        align="center"
      >
        <i class="el-icon-upload" />
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div slot="tip" class="el-upload__tip">请上传.pdf/.ppt/.pptx格式文件，且不超过50MB</div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addSeminarVisible = false">取消</el-button>
        <!-- <el-button type="warning" @click="deleteAttachment">删除附件</el-button> -->
        <el-button type="danger" :disabled="curData.fid === 0 || curData.fid === '' || curData.fid === undefined || curData.fid === null" @click="deleteAttachment">
          删除附件
        </el-button>
        <el-button type="primary" @click="completeScheduleFunction">确定</el-button>
      </div>
    </el-dialog>

    <!-- 管理员添加研讨会安排对话框 -->
    <el-dialog title="管理员添加研讨会安排" :visible.sync="addScheduleVisible" width="500px" :before-close="handleClose">
      <el-form :model="scheduleForm" label-width="90px">
        <el-form-item label="汇报组">
          <el-select v-if="curRole.includes('admin') || curRole.includes('teacher')" v-model="scheduleForm.gid" style="width: 100%" filterable placeholder="选择汇报人所在汇报组">
            <el-option
              v-for="item in teacherLists"
              :key="item.id"
              :label="item.username + item.name"
              :value="item.id"
            >
              <span style="float: left">{{ item.username + item.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">组</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="scheduleForm.gid !== undefined && scheduleForm.gid !== ''" label="汇报人">
          <el-select v-model="scheduleForm.uidArr" style="width: 100%" filterable multiple placeholder="选择汇报人">
            <el-option
              v-for="item in studentLists.find(item => item.teacher.id === scheduleForm.gid).student"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
              <span style="float: left">{{ item.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-else label="汇报人">
          <el-select v-model="scheduleForm.uidArr" style="width: 100%" disabled placeholder="选择汇报人" />
        </el-form-item>
        <el-form-item label="汇报日期">
          <div class="block">
            <el-date-picker
              v-model="scheduleForm.datepick"
              style="width: 100%"
              align="right"
              type="date"
              placeholder="选择日期"
              :picker-options="pickerOptions"
            />
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="addScheduleFunction">确定添加</el-button>
      </span>
    </el-dialog>

    <!-- 添加/编辑研讨会考勤信息对话框 -->
    <el-dialog title="编辑研讨会考勤信息" :visible.sync="addAttendanceVisible" width="700px" :before-close="handleClose">
      <el-form :model="seminarForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="11">
            <el-form-item label="汇报人">
              <!-- <el-select v-if="curRole.includes('admin') || curRole.includes('teacher')" v-model="seminarForm.uid" :placeholder="toUserName(seminarForm.uid)">
                <el-option v-for="item in this.$store.state.users.selectUsersInfo.rows" :key="item.id" :label="item.name" :value="item.id" />
              </el-select> -->
              <el-select v-if="curRole.includes('admin') || curRole.includes('teacher')" v-model="seminarForm.uid" filterable :placeholder="toUserName(seminarForm.uid)">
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
              <el-select v-if="!curRole.includes('admin') && !curRole.includes('teacher')" v-model="seminarForm.uid" :placeholder="toUserName(seminarForm.uid)" :disabled="true">
                <el-option v-for="item in this.$store.state.users.selectUsersInfo.rows" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="汇报日期">
              <el-input v-if="curRole.includes('admin') || curRole.includes('teacher')" v-model="seminarForm.date" :placeholder="curData.date" />
              <el-input v-if="!curRole.includes('admin') && !curRole.includes('teacher')" v-model="seminarForm.date" :placeholder="curData.date" :disabled="true" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="迟到">
          <el-select v-model="seminarForm.late" multiple style="width:95%" placeholder="多选以添加迟到人员">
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
        <el-form-item label="缺勤">
          <el-select v-model="seminarForm.absence" multiple style="width:95%" placeholder="多选以添加缺勤人员">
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
        <el-form-item label="请假">
          <el-select v-model="seminarForm.dayoff" multiple style="width:95%" placeholder="多选以添加请假人员">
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
      </el-form>
      <div slot="footer" class="dialog-footer">
        <!-- <button @click="test">测试</button> -->
        <el-button @click="addAttendanceVisible = false">取消</el-button>
        <el-button type="primary" @click="addAttendanceFunction">确定</el-button>
      </div>
    </el-dialog>

    <!-- <el-button class="filter-item" type="primary" icon="el-icon-plus" @click="addSeminarButton">
      添加研讨会信息
    </el-button> -->

    <el-dialog title="研讨会通知" :visible.sync="seminarNoticeVisible" width="1061px" :before-close="handleClose">
      <el-table
        id="out-table"
        ref="seminarTable"
        v-loading="tableLoading"
        :data="seminarGroupData"
        border
        fit
        highlight-current-row
        max-height="10000"
        :default-sort="{prop: 'date', order: 'ascending'}"
        class="dashboard-editor-container"
        :row-class-name="tableRowClassName"
        style="padding: 0"
      >
        <el-table-column label="时间" prop="date" width="200px" align="center">
          <template slot-scope="scope">
            <span>{{ scope.row.name.split('_')[0] }}</span>
          </template>
        </el-table-column>
        <el-table-column label="汇报组" prop="name" width="200px" align="center">
          <template slot-scope="scope">
            <el-tag :style="{color: 'white', backgroundColor: colors[scope.row.name.split('_')[1]]}">
              {{ toUserGroupName(scope.row.name.split('_')[1]) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="汇报人" prop="uids" width="500px" align="center">
          <template slot-scope="scope">
            <el-tag
              v-for="uid in scope.row.uids"
              :key="uid"
              type="primary"
              class="flex-b box list-group-item"
              style="margin: 2px 2px;"
            >
              {{ toUserName(uid) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120px" align="center">
          <template slot-scope="scope">
            <el-button
              type="primary"
              icon="el-icon-s-promotion"
              circle
              @click="mailSeminarButton(scope.row)"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-loading="mailSeminarLoading" title="发送研讨会通知" :visible.sync="mailSeminarVisible" width="700px" :before-close="handleClose">
      <el-form :model="mailSeminarForm" label-width="80px">
        <el-row>
          <el-col :span="11">
            <el-form-item label="汇报时间">
              <el-date-picker
                v-model="mailSeminarForm.date"
                style="width: 240px"
                type="datetime"
                placeholder="选择日期时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-button
              v-if="mailSeminarForm.date !== ''"
              type="success"
              plain
              style="margin-left: 25px; height: 40px"
              size="medium"
              icon="el-icon-refresh-left"
              @click="setDate(mailSeminarForm.ids, mailSeminarForm.date)"
            >
            </el-button>
          </el-col>
          <el-col :span="8">
            <el-form-item label="汇报组">
              <el-tag :style="{color: 'white', backgroundColor: colors[mailSeminarForm.gid]}">
                {{ toUserGroupName(mailSeminarForm.gid) }}
              </el-tag>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="汇报人">
          <el-select v-model="mailSeminarForm.reportUids" multiple style="width:95%" disabled>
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
        <el-form-item label="收件人">
          <el-select v-model="mailSeminarForm.uids" multiple style="width:95%" :placeholder="toUserName(seminarForm.uid)" filterable>
            <el-option v-for="item in allUsers" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="腾讯会议">
          <el-input v-model="mailSeminarForm.link" style="width:95%" placeholder="如有腾讯会议链接，请填写" />
        </el-form-item>
        <el-form-item label="线下地点">
          <el-input v-model="mailSeminarForm.place" style="width:95%" placeholder="请填写研讨会地点" />
        </el-form-item>
        <el-form-item label="备注" style="width:95%">
          <el-input
            v-model="mailSeminarForm.content"
            type="textarea"
            placeholder="如需备注，请填写"
            :rows="7"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="mailSeminarVisible = false">取消</el-button>
        <el-button type="primary" @click="mailSeminarFunction">发送</el-button>
      </div>
    </el-dialog>

    <el-container>
      <el-aside :width="asideWidth">
        <!-- 拖曳日历 -->
        <div v-if="asideFlag" class="container">
          <el-card>
            <FullCalendar ref="fullCalendar" :options="calendarOptions" />
            <div v-if="curRole.includes('admin') || curRole.includes('teacher')" id="list-group-item" class="date-box">
              <div v-for="tea in studentLists.filter(tea => curSeminarGroupList.includes(tea.teacher.id) > 0)" :key="tea.teacher.id">
                <el-divider style="margin: 0;" />
                <el-tag type="danger" class="flex-b box list-group-item" style="margin: 2px 2px;" size="small">
                  {{ tea.teacher.name }}
                </el-tag>
                <el-tag v-for="stu in tea.student.filter(item => item.role.includes('doctor'))" :key="stu.id" type="success" class="flex-b box list-group-item" style="margin: 2px 2px;" size="small">
                  {{ stu.name }}
                </el-tag>
                <el-tag v-for="stu in tea.student.filter(item => item.role.includes('master'))" :key="stu.id" class="flex-b box list-group-item" style="margin: 2px 2px;" size="small">
                  {{ stu.name }}
                </el-tag>
              </div>
              <el-divider style="margin: 0;" />
            </div>
          </el-card>
        </div>
      </el-aside>
      <el-main>
        <!--查询表单-->
        <el-form :inline="true" :model="selectSeminarCondition" class="demo-form-inline" style="margin-top: 5px">
          <el-form-item label="汇报组" style="margin-left: 10px">
            <el-select v-model="selectedSeminarGroup" clearable placeholder="请选择" style="width: 250px">
              <el-option
                v-for="item in uniqueArr(groupLists)"
                :key="item.id"
                :label="item.name"
                :value="item.gid"
              >
                <span style="float: left">{{ item.name }}</span>
                <span style="float: right; color: #909091; font-size: 13px">{{ '组' + item.gid.toString().padStart(2, '0') }}</span>
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="汇报人" style="margin-left: 10px">
            <el-select v-model="selectedUid" clearable style="width: 100%" placeholder="选择汇报人">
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
          <el-form-item label="时间" style="margin-left: 10px">
            <MyDatePicker3 :key="childDatePicker3Key" ref="childDatePicker3" :selected-date="selectDate" />
          </el-form-item>
          <el-form-item>
            <el-button v-loading.fullscreen.lock="fullscreenLoading" style="margin-left: 10px" class="filter-item" type="primary" icon="el-icon-search" size="small" @click="handleSelect">
              查询
            </el-button>
            <el-button style="margin-left: 10px" class="filter-item" type="primary" size="small" icon="el-icon-search" @click="seminarNotice">会议通知</el-button>
          </el-form-item>
          <!-- <el-form-item>
            <el-button v-if="curRole.includes('admin')" style="margin-left: 10px" class="filter-item" type="primary" icon="el-icon-date" @click="addScheduleButton">
              管理员添加研讨会安排
            </el-button>
          </el-form-item> -->
          <el-form-item>
            <el-button v-if="curRole.includes('teacher') || curRole.includes('admin')" style="margin-left: 10px" type="success" size="small" icon="el-icon-document" @click="exportExcel">
              导出本页至Excel
            </el-button>
          </el-form-item>
          <!-- <el-form-item>
            <el-button style="margin-left: 10px" class="filter-item" type="primary" @click="test">
              测试
            </el-button>
          </el-form-item> -->
        </el-form>
        <el-scrollbar ref="scrollMenuRef" style="height: calc(100vh - 200px); overflow-y: auto;">
          <!-- 表格 -->
          <!--          el-table-->
          <!--            id="out-table"-->
          <!--            ref="seminarTable"-->
          <!--            v-loading="tableLoading"-->
          <!--            :data="seminarData"-->
          <!--            border-->
          <!--            fit-->
          <!--            highlight-current-row-->
          <!--            max-height="10000"-->
          <!--            :default-sort="{prop: 'date', order: 'ascending'}"-->
          <!--            :span-method="spanMethod"-->
          <!--            class="dashboard-editor-container"-->
          <!--            :row-class-name="tableRowClassName"-->
          <!--            style="padding: 0"-->
          <!--          -->
          <el-table
            id="out-table"
            ref="seminarTable"
            v-loading="tableLoading"
            :data="seminarData"
            border
            fit
            highlight-current-row
            max-height="10000"
            :default-sort="{prop: 'date', order: 'ascending'}"
            class="dashboard-editor-container"
            :row-class-name="tableRowClassName"
            style="padding: 0"
          >
            <el-table-column label="汇报日期" prop="date" width="200px">
              <template slot-scope="scope">
                <span>{{ new Date(scope.row.date).toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column label="汇报组" prop="gid" width="175px">
              <template slot-scope="scope">
                <el-tag :style="{color: 'white', backgroundColor: colors[scope.row.gid]}">
                  {{ toUserGroupName(scope.row.gid) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="汇报人" prop="uid" width="80px" align="center">
              <template slot-scope="scope">
                <span>{{ toUserName(scope.row.uid) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="标题 / 提纲" prop="outline">
              <template slot-scope="scope">
                <div v-if="scope.row.title !== '' && scope.row.title !== null" style="margin-top: -10px; margin-bottom: 0px;">
                  <el-button type="text">标题</el-button>
                  <el-divider direction="vertical" />
                  <span>{{ scope.row.title }}</span>
                </div>
                <div v-if="scope.row.outline1 !== '' && scope.row.outline1 !== null">
                  <el-divider class="el-divider-small" />
                  <el-row :gutter="12">
                    <el-col v-if="scope.row.outline1 !== ''" :span="24"><span>{{ scope.row.outline1 }}</span></el-col>
                    <el-col v-if="scope.row.outline2 !== ''" :span="24"><span>{{ scope.row.outline2 }}</span></el-col>
                    <el-col v-if="scope.row.outline3 !== ''" :span="24"><span>{{ scope.row.outline3 }}</span></el-col>
                    <el-col v-if="scope.row.outline4 !== ''" :span="24"><span>{{ scope.row.outline4 }}</span></el-col>
                    <el-col v-if="scope.row.outline5 !== ''" :span="24"><span>{{ scope.row.outline5 }}</span></el-col>
                    <el-col v-if="scope.row.outline6 !== ''" :span="24"><span>{{ scope.row.outline6 }}</span></el-col>
                    <el-col v-if="scope.row.outline7 !== ''" :span="24"><span>{{ scope.row.outline7 }}</span></el-col>
                  </el-row>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="考勤" prop="attendance" width="250px">
              <template slot-scope="scope">
                <div v-if="scope.row.late || scope.row.absence || scope.row.dayoff">
                  <el-button type="text">迟到</el-button>
                  <el-divider direction="vertical" />
                  <div v-for="item in getAttendanceList(scope.row.late)" :key="item" style="display:inline-block">
                    <el-tag
                      type="warning"
                      effect="plain"
                      size="small"
                    >
                      {{ item }}
                    </el-tag>
                    <span>{{ '\xa0' }}</span>
                  </div>
                </div>
                <div v-if="scope.row.late || scope.row.absence || scope.row.dayoff">
                  <el-button type="text">缺勤</el-button>
                  <el-divider direction="vertical" />
                  <div v-for="item in getAttendanceList(scope.row.absence)" :key="item" style="display:inline-block">
                    <el-tag
                      type="danger"
                      effect="plain"
                      size="small"
                    >
                      {{ item }}
                    </el-tag>
                    <span>{{ '\xa0' }}</span>
                  </div>
                </div>
                <div v-if="scope.row.late || scope.row.absence || scope.row.dayoff">
                  <el-button type="text">请假</el-button>
                  <el-divider direction="vertical" />
                  <div v-for="item in getAttendanceList(scope.row.dayoff)" :key="item" style="display:inline-block">
                    <el-tag
                      type="info"
                      effect="plain"
                      size="small"
                    >
                      {{ item }}
                    </el-tag>
                    <span>{{ '\xa0' }}</span>
                  </div>
                </div>
                <div v-if="!scope.row.late && !scope.row.absence && !scope.row.dayoff">
                  <el-button type="text">出勤</el-button>
                  <el-divider direction="vertical" />
                  <el-tag type="success" effect="plain" size="small">
                    <span>全勤</span>
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="220px" align="center">
              <template slot-scope="scope">
                <el-button
                  v-if="curUid === scope.row.uid || curRole.includes('admin')"
                  type="primary"
                  icon="el-icon-edit"
                  circle
                  @click="addSeminarButton(scope.row)"
                />
                <el-button
                  v-else
                  type="primary"
                  icon="el-icon-edit"
                  circle
                  disabled
                />
                <el-button
                  v-if="scope.row.fid > 0"
                  v-loading.fullscreen.lock="fullscreenLoading"
                  icon="el-icon-download"
                  type="success"
                  circle
                  @click="downloadFileButton(scope.row)"
                />
                <el-button
                  v-else
                  icon="el-icon-download"
                  type="info"
                  circle
                  disabled
                />
                <el-button
                  v-if="curRole.includes('admin')"
                  icon="el-icon-check"
                  type="warning"
                  circle
                  @click="addAttendanceButton(scope.row)"
                />
                <el-button
                  v-if="curRole.includes('admin')"
                  icon="el-icon-delete"
                  type="danger"
                  circle
                  @click="deleteSeminarButton(scope.row)"
                />
                <el-button
                  v-else
                  icon="el-icon-delete"
                  type="danger"
                  circle
                  disabled
                />
              </template>
            </el-table-column>
          </el-table>
        </el-scrollbar>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import { getSemesterByPage } from '@/api/semester'
import { getRowSpanMethod } from '@/views/academic/use-span-method.js'
import { downloadFileCheck, downloadFile, getFilesByIds } from '@/api/upload'
import {
  getSeminarGroup,
  saveSeminar,
  updateSeminarWithFile,
  updateSeminar,
  updateSeminarAttendance,
  updateSeminarDate,
  deleteSeminar,
  deleteAttachment,
  sendSeminarMail
} from '@/api/seminar'
import MyDatePicker3 from '@/views/academic/MyDatePicker3'
import { getTeacherList } from '@/api/user'
import store from '@/store'
import FileSaver from 'file-saver'
import * as XLSX from 'xlsx'
import { getUserGroup } from '@/api/user/userGroup'

// 日历
import * as moment from 'moment'
import FullCalendar from '@fullcalendar/vue'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin, { Draggable } from '@fullcalendar/interaction'

export default {
  name: 'Seminar',
  components: {
    MyDatePicker3,
    FullCalendar
  },
  data() {
    return {
      downloadProgress: 0,
      uploadProgress: 0,
      downloadProgressDialogVisible: false,
      uploadProgressDialogVisible: false,
      curRow: 0,
      tableLoading: false,
      allUsers: [],
      selectedSeminarGroup: '',
      selectedStudent: '',
      teacherLists: [],
      studentLists: [],
      groupLists: [],
      tableHeight: '',
      curRole: this.$store.state.user.roles,
      curUid: 0,
      curData: {},
      curSeminarGroupList: [],
      fullscreenLoading: false,
      uploadFile: '',
      uploadUrl: '',
      fileList: [],
      removeFlag: false,
      scheduleForm: {
        gid: '',
        uidArr: [],
        datepick: ''
      },
      seminarForm: {
        uid: '',
        date: '',
        title: '',
        outline: [{
          id: '',
          data: ''
        }],
        absence: [],
        late: [],
        dayoff: [],
        fid: ''
      },
      userCondition: {
        name: ''
      },
      selectSeminarCondition: {
        uid: '',
        gid: '',
        date: '',
        date2: ''
      },
      addSeminarVisible: false,
      addAttendanceVisible: false,
      addScheduleVisible: false,
      pickerOptions: {
        shortcuts: [{
          text: '本周四',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4))
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4))
            }
          }
        }, {
          text: '下周四*1',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7)
            }
          }
        }, {
          text: '下周四*2',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 2)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 2)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 2)
            }
          }
        }, {
          text: '下周四*3',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 3)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 3)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 3)
            }
          }
        }, {
          text: '下周四*4',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 4)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 4)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 4)
            }
          }
        }, {
          text: '下周四*5',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 5)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 5)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 5)
            }
          }
        }, {
          text: '下周四*6',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 6)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 6)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 6)
            }
          }
        }, {
          text: '下周四*7',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 7)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 7)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 7)
            }
          }
        }, {
          text: '下周四*8',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 8)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 8)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 8)
            }
          }
        }, {
          text: '下周四*9',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 9)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 9)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 9)
            }
          }
        }, {
          text: '下周四*10',
          onClick(picker) {
            const now = new Date()
            const nowWeekID = now.getDay() || 7
            if (nowWeekID === 4) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 10)
            } else if (nowWeekID === 0 || nowWeekID >= 5) {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 10)
            } else {
              picker.$emit('pick', now - 3600 * 1000 * 24 * (nowWeekID - 4) + 3600 * 1000 * 24 * 7 * 10)
            }
          }
        }]
      },
      spanMethod: () => { return { rowspan: 0, colspan: 0 } },
      seminarData: [],
      calendarData: [],
      semesterDefault: [],
      selectDate: [],
      childDatePicker3Key: 0,
      // 日历
      eventEl: null,
      calendarOptions: { // 拖拽日历配置
        plugins: [dayGridPlugin, interactionPlugin],
        firstDay: 7, // 把每周设置为从周一开始
        header: { // 日历头部
          left: 'prev, next today',
          center: 'title',
          right: 'custom'
        },
        /* 设置按钮文字 */
        buttonText: {
          today: '今天'
        },
        initialView: 'dayGridMonth',
        locale: 'zh-cn', // 配置中文
        selectable: true, // 可编辑
        // dayMaxEvents: true,
        slotMinutes: 15,
        editable: true, // 日历上是否可拖拽
        eventDrop: this.dragEvent,
        droppable: true,
        dropAccept: '.list-group-item',
        drop: this.dropEvent,
        eventClick: this.deleteEvent,
        customButtons: {
          prev: {
            // this overrides the prev button
            text: 'PREV',
            click: () => {
              this.prevMethod()
            }
          },
          next: {
            // this overrides the next button
            text: 'PREV',
            click: () => {
              this.nextMethod()
            }
          },
          today: {
            text: '今天',
            click: () => {
              this.todayMethod()
            }
          }
        },
        events: [],
        height: 'auto'
      },
      start: null,
      end: null,
      calendarEvents: [],
      asideWidth: '35%',
      asideFlag: true,
      colors: ['#242424', '#003B82', '#004545', '#7F0101', '#873F00', '#78004B', '#4E0061', '#695E00'],
      allCalendarOptionsEvents: [],
      selectedUid: null,
      seminarNoticeVisible: false,
      seminarGroupData: [],
      userGroupList: [],
      mailSeminarVisible: false,
      mailSeminarForm: {
        date: '',
        gid: 0,
        reportUids: [],
        ids: [],
        uids: [],
        link: '',
        place: '',
        content: ''
      },
      mailSeminarLoading: false
    }
  },
  watch: {
    allUsers() {
      this.handleDefaultSelect()
      this.selectCalendar()
    },
    selectedSeminarGroup() {
      this.handleSelect()
    }
  },
  mounted() {
    // this.getUserLists()
    // this.selectCalendar()
    this.init()
    this.curUid = this.$store.state.user.id
    const that = this
    window.onresize = () => {
      return (() => {
        const screenHeight = document.documentElement.clientHeight - 160 + 'px'
        that.tableHeight = screenHeight
      })()
    }
    // 日历
    var containerEl = document.getElementById('list-group-item')
    // 初始化外部事件
    new Draggable(containerEl, {
      itemSelector: '.list-group-item'
    }
    )
  },
  created() {
    // this.handleDefaultSelect()
    this.getUserLists()
    const screenHeight = document.documentElement.clientHeight - 160 + 'px'
    this.$nextTick(() => {
      this.tableHeight = screenHeight
    })
  },
  inject: ['reload'], // 注入
  methods: {
    async init() {
      await this.selectSemester()
      await this.selectSeminarGroup()
      await this.getUserGroup()
    },
    getUserLists() {
      getTeacherList().then((res) => {
        this.teacherLists = res.data
        // this.selectedTeacher = this.$store.getters.supervisor
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ teacher: this.teacherLists[i], student: [] })
        }
        this.getStudentLists()
      }).catch(() => {
      })
    },
    getStudentLists() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.allUsers = this.$store.state.users.selectUsersInfo
          for (let i = 0; i < this.allUsers.length; i++) {
            if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生')) {
              for (let j = 0; j < this.teacherLists.length; j++) {
                if (this.allUsers[i].supervisor === this.studentLists[j].teacher.id) {
                  this.studentLists[j].student.push(this.allUsers[i])
                }
              }
            }
          }
        }).catch(() => {
        })
      } else {
        this.allUsers = this.$store.state.users.selectUsersInfo
        for (let i = 0; i < this.allUsers.length; i++) {
          if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生')) {
            for (let j = 0; j < this.teacherLists.length; j++) {
              if (this.allUsers[i].supervisor === this.studentLists[j].teacher.id) {
                this.studentLists[j].student.push(this.allUsers[i])
              }
            }
          }
        }
      }
    },
    selectSeminarGroup() {
      const conditionData = {
      }
      getSeminarGroup(conditionData).then((res) => {
        this.groupLists = res.data
      })
    },
    handleClose(done) {
      this.$confirm('确认关闭？')
        // eslint-disable-next-line
        .then(_ => {
          done()
        })
        // eslint-disable-next-line
        .catch(_ => {})
    },
    getTableData() {
      this.spanMethod = getRowSpanMethod(this.seminarData, ['date', 'attendance'])
    },
    addSeminarButton(data) {
      this.uploadFile = ''
      this.curData = data
      this.seminarForm.uid = this.curData.uid
      this.seminarForm.date = this.curData.date
      this.seminarForm.title = this.curData.title
      this.seminarForm.outline = []
      this.seminarForm.fid = this.curData.fid
      for (var i = 1; i < 8; i++) {
        if (this.curData['outline' + i] !== '' && this.curData['outline' + i] !== null && this.curData['outline' + i] !== undefined) {
          this.seminarForm.outline.push({
            id: i - 1,
            data: this.curData['outline' + i]
          })
        } else {
          if (i === 1) {
            this.seminarForm.outline.push({
              id: 1,
              data: ''
            })
          }
        }
      }
      if (this.seminarForm.fid === null || this.seminarForm.fid === undefined) {
        this.fileList = []
      } else {
        getFilesByIds([this.seminarForm.fid]).then((res) => {
          this.fileList = []
          for (let index = 0; index < res.data.length; index++) {
            // this.seminarForm.fid = res.data[index].id
            const file = {
              'name': res.data[index].fileName,
              'fid': res.data[index].id
            }
            this.fileList.push(file)
          }
        })
      }
      // this.seminarForm.outline1 = this.curData.title
      this.addSeminarVisible = true
      // this.fileList =
    },
    deleteOutline(item, index) {
      if (this.seminarForm.outline.length <= 1) {
        return false
      }
      this.seminarForm.outline.splice(index, 1)
    },
    addOutline(item) {
      if (this.seminarForm.outline.length >= 7) {
        this.$message({
          type: 'error',
          message: '提纲项数量已达上限'
        })
      } else {
        this.seminarForm.outline.push({
          id: this.seminarForm.outline.length + 1,
          data: ''
        })
      }
    },
    checkType(file, fileList) {
      const fileType = file.name.substring(file.name.lastIndexOf('.') + 1)
      if (fileType !== 'pdf' && fileType !== 'ppt' && fileType !== 'pptx') {
        this.$message({
          type: 'error',
          message: '上传文件格式不正确！'
        })
        fileList.pop()
      } else if (file.size / 1024 / 1024 > 50) {
        this.$message({
          type: 'error',
          message: '上传文件大小不能超过50MB！'
        })
        fileList.pop()
      } else {
        this.removeFlag = false
        this.uploadFile = file
        this.uploadUrl = URL.createObjectURL(this.uploadFile.raw)
      }
    },
    exportExcel() {
      var wb = XLSX.utils.table_to_book(document.querySelector('#out-table'))
      var wbout = XLSX.write(wb, { bookType: 'xlsx', bookSST: true, type: 'array' })
      try {
        FileSaver.saveAs(new Blob([wbout], { type: 'application/octet-stream' }), '研讨会记录.xlsx')
      } catch (e) { if (typeof console !== 'undefined') console.log(e, wbout) }
      return wbout
    },
    exceed(files, fileList) {
      files
      fileList
      this.$message.error('最多上传1个文件！')
    },
    beforeRemove() {
      this.fileList = []
      this.removeFlag = true
    },
    autoScroll() {
      const elTable = this.$refs.seminarTable.$el
      const targetTop = elTable.querySelectorAll('.el-table__body tr')[this.curRow].getBoundingClientRect().top // 该行的位置
      const containerTop = elTable.querySelector('.el-table__body').getBoundingClientRect().top // body的位置
      this.$refs.scrollMenuRef.wrap.scrollTop = targetTop - containerTop
    },
    toUserName(uid) {
      if (uid) {
        const userArr = this.$store.getters.users
        for (var i = 0; i < userArr.length; i++) {
          if (userArr[i].id === uid) {
            return userArr[i].name
          }
        }
        return uid
      } else {
        return ''
      }
    },
    toUserGroupName(gid) {
      gid = parseInt(gid)
      if (gid) {
        for (var i = 0; i < this.groupLists.length; i++) {
          if (this.groupLists[i].id === gid) {
            return this.groupLists[i].name
          }
        }
        return gid
      } else {
        return ''
      }
    },
    getUsers() {
      const conditionData = {
        'userCondition': this.userCondition,
        'currentPage': 1,
        'pageSize': 100
      }
      this.$store.dispatch('users/getSelectedUsers', conditionData)
    },
    addScheduleButton() {
      this.addScheduleVisible = true
    },
    addScheduleFunction() {
      for (var i = 0; i < this.scheduleForm.uidArr.length; i++) {
        const conditionData = {
          'gid': this.selectedSeminarGroup,
          'uid': this.scheduleForm.uidArr[i],
          'date': this.getMyTime(this.scheduleForm.datepick)
        }
        saveSeminar(conditionData).then((response) => {
          for (var key in this.scheduleForm) {
            delete this.scheduleForm[key]
          }
        })
      }
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
      setTimeout(() => {
        loading.close()
        this.reload()
      }, 500)
    },
    addAttendanceFunction() {
      const lateStr = this.encodeAttendance(this.seminarForm.late)
      const absenceStr = this.encodeAttendance(this.seminarForm.absence)
      const dayoffStr = this.encodeAttendance(this.seminarForm.dayoff)
      const conditionData = {
        'id': this.curData.id,
        'absence': absenceStr,
        'late': lateStr,
        'dayoff': dayoffStr
      }
      updateSeminarAttendance(conditionData).then((response) => {
        this.addAttendanceVisible = false
      }).catch(() => {
      })
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
      setTimeout(() => {
        loading.close()
        this.reload()
      }, 500)
    },
    completeScheduleFunction() {
      if (this.removeFlag) {
        const conditionData = {
          'id': this.curData.id,
          'uid': this.seminarForm.uid,
          'date': this.getMyTime(this.seminarForm.date),
          'title': this.seminarForm.title,
          'outline1': this.seminarForm.outline.length > 0 ? this.seminarForm.outline[0].data : '',
          'outline2': this.seminarForm.outline.length > 1 ? this.seminarForm.outline[1].data : '',
          'outline3': this.seminarForm.outline.length > 2 ? this.seminarForm.outline[2].data : '',
          'outline4': this.seminarForm.outline.length > 3 ? this.seminarForm.outline[3].data : '',
          'outline5': this.seminarForm.outline.length > 4 ? this.seminarForm.outline[4].data : '',
          'outline6': this.seminarForm.outline.length > 5 ? this.seminarForm.outline[5].data : '',
          'outline7': this.seminarForm.outline.length > 6 ? this.seminarForm.outline[6].data : '',
          'fid': -1
        }
        updateSeminar(conditionData).then((response) => {
          this.uploadFile = ''
          this.removeFlag = false
        }).catch(() => {
          this.removeFlag = false
        })
      } else {
        if (this.uploadFile) {
          const formData = new FormData()
          formData.append('id', this.seminarForm.fid ? this.seminarForm.fid : -1)
          formData.append('uploadFile', this.uploadFile ? this.uploadFile.raw : '')
          formData.append('fileName', this.uploadFile ? this.uploadFile.name : '')
          formData.append('type', '研讨会附件')
          formData.append('uid', this.$store.state.user.id)
          formData.append('uidzh', this.$store.state.user.name)
          formData.append('uploadTime', this.getMyTime(new Date()))
          formData.append('fileSize', this.uploadFile ? this.uploadFile.size : -1)
          const seminar = {
            'id': this.curData.id,
            'uid': this.seminarForm.uid,
            'date': this.getMyTime(this.seminarForm.date),
            'title': this.seminarForm.title,
            'outline1': this.seminarForm.outline.length > 0 ? this.seminarForm.outline[0].data : '',
            'outline2': this.seminarForm.outline.length > 1 ? this.seminarForm.outline[1].data : '',
            'outline3': this.seminarForm.outline.length > 2 ? this.seminarForm.outline[2].data : '',
            'outline4': this.seminarForm.outline.length > 3 ? this.seminarForm.outline[3].data : '',
            'outline5': this.seminarForm.outline.length > 4 ? this.seminarForm.outline[4].data : '',
            'outline6': this.seminarForm.outline.length > 5 ? this.seminarForm.outline[5].data : '',
            'outline7': this.seminarForm.outline.length > 6 ? this.seminarForm.outline[6].data : '',
            'absence': '',
            'late': '',
            'dayoff': '',
            'fid': this.seminarForm.fid ? this.seminarForm.fid : -1
          }
          formData.append('seminar', JSON.stringify(seminar))
          this.uploadProgressDialogVisible = true
          updateSeminarWithFile(formData, (e) => {
            this.uploadProgress = Math.round(e.loaded / e.total * 100)
          }).then((response) => {
            setTimeout(() => {
              this.uploadProgressDialogVisible = false
              this.uploadFile = ''
              this.uploadProgress = 0
              // loading.close()
              this.reload()
            }, 1000)
          }).catch(() => {
            this.uploadFile = ''
          })
        } else {
          const conditionData = {
            'id': this.curData.id,
            'uid': this.seminarForm.uid,
            'date': this.getMyTime(this.seminarForm.date),
            'title': this.seminarForm.title,
            'outline1': this.seminarForm.outline.length > 0 ? this.seminarForm.outline[0].data : '',
            'outline2': this.seminarForm.outline.length > 1 ? this.seminarForm.outline[1].data : '',
            'outline3': this.seminarForm.outline.length > 2 ? this.seminarForm.outline[2].data : '',
            'outline4': this.seminarForm.outline.length > 3 ? this.seminarForm.outline[3].data : '',
            'outline5': this.seminarForm.outline.length > 4 ? this.seminarForm.outline[4].data : '',
            'outline6': this.seminarForm.outline.length > 5 ? this.seminarForm.outline[5].data : '',
            'outline7': this.seminarForm.outline.length > 6 ? this.seminarForm.outline[6].data : '',
            'fid': this.seminarForm.fid
          }
          updateSeminar(conditionData).then((response) => {
            this.uploadFile = ''
          }).catch(() => {
          })
        }
      }
      this.addSeminarVisible = false
      this.handleSelect()
    },
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
      const h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
      const m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
      const s = (date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds())
      return Y + M + D + h + m + s
    },
    getAttendanceList(str) {
      if (str === undefined || str === '' || str === null) {
        return ''
      } else {
        var attendanceArr = []
        if (str.indexOf(',') !== -1) {
          attendanceArr = str.split(',')
        } else {
          attendanceArr.push(str)
        }
        const userArr = this.$store.getters.users
        for (var j = 0; j < attendanceArr.length; j++) {
          for (var i = 0; i < userArr.length; i++) {
            if (attendanceArr[j] === (userArr[i].id).toString()) {
              attendanceArr[j] = userArr[i].name
            }
          }
        }
        return attendanceArr
      }
    },
    encodeAttendance(arr) {
      if (arr.length > 0) {
        var str = ''
        for (var i = 0; i < arr.length; i++) {
          str += arr[i] + ','
        }
        str = str.substring(0, str.length - 1)
        return str
      } else {
        return ''
      }
    },
    deleteSeminarButton(data) {
      const ids = []
      ids.push(data.id)
      deleteSeminar(ids).then((response) => {
        const arr = this.$store.state.seminar.seminarInfo
        const index = arr.findIndex(item => {
          if (item.id === data.id) {
            return true
          }
        })
        this.$store.state.seminar.seminarInfo.splice(index, 1)
      })
    },
    handleDownload(fileUrl) {
      this.fullscreenLoading = true
      setTimeout(() => {
        downloadFileCheck(fileUrl).then((res) => {
          this.downloadProgressDialogVisible = true
          downloadFile(fileUrl, (e) => {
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
              a.download = fileUrl
              a.href = e.target.result
              document.body.appendChild(a)
              a.click()
              document.body.removeChild(a)
            }
            this.fullscreenLoading = false
            return res
          }).finally(() => {
            // this.loading = false
          })
        })
      }, 500)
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
    tableRowClassName({ row, rowIndex }) {
      const start = this.getMonday('s', 0)
      const end = this.getMonday('e', 0)
      if (row.date >= start && row.date <= end) {
        this.curRow = rowIndex
        return 'success-row'
      }
      return ''
    },
    downloadFileButton(data) {
      if (data.fid === null || data.fid === undefined) {
        this.$message({
          type: 'error',
          message: '该项暂无附件可下载'
        })
      } else {
        const conditionData = {
          'fileCondition': {
            type: '研讨会附件'
          },
          'currentPage': 1,
          'pageSize': 500
        }
        this.$store.dispatch('files/getFiles', conditionData).then(() => {
          if (this.$store.state.files.selectFilesInfo.rows === null) {
            this.$store.state.files.selectFilesInfo.rows = []
          }
          for (var i = 0; i < this.$store.state.files.selectFilesInfo.rows.length; i++) {
            if (this.$store.state.files.selectFilesInfo.rows[i].id === data.fid) {
              this.handleDownload(this.$store.state.files.selectFilesInfo.rows[i].fileLink)
            }
          }
        }).catch(() => {
        })
      }
      // handleDownload(fileUrl)
    },
    addAttendanceButton(data) {
      this.curData = data
      this.seminarForm.uid = this.curData.uid
      this.seminarForm.date = this.curData.date
      // this.seminarForm.late = this.curData.late
      // this.seminarForm.absence = this.curData.absence
      // this.seminarForm.dayoff = this.curData.dayoff
      setTimeout(() => {
        var lateStrList = this.curData.late ? this.curData.late.split(',') : []
        var absenceStrList = this.curData.absence ? this.curData.absence.split(',') : []
        var dayoffStrList = this.curData.dayoff ? this.curData.dayoff.split(',') : []
        this.seminarForm.late = lateStrList.map(function(data) {
          return +data
        })
        this.seminarForm.absence = absenceStrList.map(function(data) {
          return +data
        })
        this.seminarForm.dayoff = dayoffStrList.map(function(data) {
          return +data
        })
      }, 100)
      this.addAttendanceVisible = true
    },
    deleteAttachment() {
      this.curData.fid = null
      deleteAttachment(this.curData.id).then(() => {
        this.addSeminarVisible = false
      }).catch(() => {
      })
    },
    handleSelect() {
      this.tableLoading = true
      this.selectSeminarCondition.uid = this.selectedUid
      this.selectSeminarCondition.gid = this.selectedSeminarGroup
      if (this.$refs.childDatePicker3.value2 === null || this.$refs.childDatePicker3.value2 === undefined) {
        this.selectSeminarCondition.date = ''
        this.selectSeminarCondition.date2 = ''
      } else {
        if (this.$refs.childDatePicker3.getTimeArr()[0] === undefined || JSON.stringify(this.$refs.childDatePicker3.getTimeArr()[0]) === '{}') {
          this.selectSeminarCondition.date = ''
          this.selectSeminarCondition.date2 = ''
        } else {
          this.selectSeminarCondition.date = this.getMyTime((this.$refs.childDatePicker3.getTimeArr())[0])
          this.selectSeminarCondition.date2 = this.getMyTime((this.$refs.childDatePicker3.getTimeArr())[1])
        }
      }
      const conditionData = {
        'seminarCondition': this.selectSeminarCondition
      }
      setTimeout(() => {
        this.$store.dispatch('seminar/getSeminar', conditionData).then(() => {
          if (this.$store.state.seminar.seminarInfo.rows === null) {
            this.$store.state.seminar.seminarInfo.rows = []
          }
          this.seminarData = this.$store.state.seminar.seminarInfo
          this.seminarGroupData = this.getSeminarGroupData()
          this.getTableData()
          this.tableLoading = false
          setTimeout(() => {
            this.autoScroll()
          }, 100)
        }).catch(() => {
        })
      }, 1000)
      this.calendarOptions.events = this.allCalendarOptionsEvents
        .filter(item => this.selectedSeminarGroup ? item.gid === this.selectedSeminarGroup : true)
        .filter(item => this.selectSeminarCondition.date ? item.start >= Date.parse(moment(this.selectSeminarCondition.date).format()) : true)
        .filter(item => this.selectSeminarCondition.date2 ? item.start <= Date.parse(moment(this.selectSeminarCondition.date2).format()) : true)
        .filter(item => this.selectedUid ? item.uid === this.selectedUid : true)
    },
    handleAllSelect() {
      const conditionData = {
        'seminarCondition': {
          uid: '',
          gid: '',
          date: '',
          date2: ''
        }
      }
      this.$store.dispatch('seminar/getSeminar', conditionData).then(() => {
        // this.calendarData = this.$store.state.seminar.seminarInfo
        this.getTableData()
        this.tableLoading = false
        setTimeout(() => {
          this.autoScroll()
        }, 100)
      }).catch(() => {
      })
    },
    handleDefaultSelect() {
      this.tableLoading = true
      // this.selectSeminarCondition.uid = this.$store.state.user.id
      this.selectSeminarCondition.uid = ''
      const seminarGroupConditionData = {
        'uid': this.$store.getters.supervisor
      }
      getSeminarGroup(seminarGroupConditionData).then((res) => {
        this.selectSeminarCondition.gid = null
        this.selectedSeminarGroup = null
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.curSeminarGroupList.push(this.teacherLists[i].id)
        }
      })
      if (this.semesterDefault === null || this.semesterDefault === undefined) {
        this.selectSeminarCondition.date = ''
        this.selectSeminarCondition.date2 = ''
      } else {
        if (this.semesterDefault[0] === undefined || JSON.stringify(this.semesterDefault) === '{}') {
          this.selectSeminarCondition.date = ''
          this.selectSeminarCondition.date2 = ''
        } else {
          this.selectSeminarCondition.date = this.getMyTime(this.semesterDefault[0])
          this.selectSeminarCondition.date2 = this.getMyTime(this.semesterDefault[1])
        }
      }
      const conditionData = {
        'seminarCondition': this.selectSeminarCondition
      }
      // console.log(this.semesterDefault)
      setTimeout(() => {
        this.$store.dispatch('seminar/getSeminar', conditionData).then(() => {
          if (this.$store.state.seminar.seminarInfo.rows === null) {
            this.$store.state.seminar.seminarInfo.rows = []
          }
          // var filterCalendarList =
          this.seminarData = this.$store.state.seminar.seminarInfo
          this.seminarGroupData = this.getSeminarGroupData()
          this.getTableData()
          this.tableLoading = false
          setTimeout(() => {
            this.autoScroll()
          }, 100)
        }).catch(() => {
        })
      }, 1000)
    },
    selectCalendar() {
      const conditionData = {
        'seminarCondition': {
          uid: '',
          gid: '',
          date: '',
          date2: ''
        }
      }
      this.$store.dispatch('seminar/getSeminar', conditionData).then(() => {
        var filterCalendarList = this.$store.state.seminar.seminarInfo
        this.calendarOptions.events = filterCalendarList.map(item => {
          const user = this.allUsers.find(stu => stu.id === item.uid)
          return {
            id: item.id,
            uid: item.uid,
            gid: item.gid,
            title: user.name + ' 组' + item.gid.toString().padStart(2, '0'),
            start: Date.parse(moment(item.date).format()),
            end: Date.parse(moment(item.date).format()),
            allDay: true,
            backgroundColor: item.gid === 1 ? this.colors[1] : item.gid === 2 ? this.colors[2] : item.gid === 3 ? this.colors[3]
              : item.gid === 4 ? this.colors[4] : item.gid === 5 ? this.colors[5] : item.gid === 6 ? this.colors[6] : item.gid === 7 ? this.colors[7] : this.colors[0],
            borderColor: item.gid === 1 ? this.colors[1] : item.gid === 2 ? this.colors[2] : item.gid === 3 ? this.colors[3]
              : item.gid === 4 ? this.colors[4] : item.gid === 5 ? this.colors[5] : item.gid === 6 ? this.colors[6] : item.gid === 7 ? this.colors[7] : this.colors[0]
            // backgroundColor: user.roleId.includes(2) ? '#F56C6C' : user.roleId.includes(4) ? '#67C23A' : user.roleId.includes(3) ? '#409EFF' : '#E6A23C',
            // borderColor: user.roleId.includes(2) ? '#F56C6C' : user.roleId.includes(4) ? '#67C23A' : user.roleId.includes(3) ? '#409EFF' : '#E6A23C'
          }
        })
        this.allCalendarOptionsEvents = this.calendarOptions.events
        this.calendarOptions.events = this.allCalendarOptionsEvents
          .filter(item => this.selectedSeminarGroup ? item.gid === this.selectedSeminarGroup : true)
          .filter(item => this.selectDate[0] ? item.start >= Date.parse(moment(this.selectDate[0]).format()) : true)
          .filter(item => this.selectDate[1] ? item.start <= Date.parse(moment(this.selectDate[1]).format()) : true)
          .filter(item => this.selectedUid ? item.uid === this.selectedUid : true)
        // this.calendarOptions.events = arr
      }).catch(() => {
      })
    },
    selectSemester() {
      const dataToSend = {}
      dataToSend.currentPage = 1
      dataToSend.pageSize = 100
      dataToSend.semesterCondition = {}
      getSemesterByPage(dataToSend).then((res) => {
        this.semesterDefault[0] = new Date(res.data.rows[0].start)
        this.semesterDefault[1] = new Date(res.data.rows[0].end)
        this.selectDate[0] = new Date(res.data.rows[0].start)
        this.selectDate[1] = new Date(res.data.rows[0].end)
        this.childDatePicker3Key += 1
      })
    },
    uniqueArr(arr) {
      const res = new Map()
      return arr.filter((item) => !res.has(item.gid) && res.set(item.gid, 1))
    },
    // 日历
    /** 上个月  */
    prevMethod() {
      this.$refs.fullCalendar.getApi().prev() // 更新上个月视图
    },
    /** 下个月  */
    nextMethod() {
      this.$refs.fullCalendar.getApi().next() // 更新下个月视图
    },
    /** 今天  */
    todayMethod() {
      this.$refs.fullCalendar.getApi().today() // 更新今天视图
    },
    dropEvent(date, allDay) {
      if (!this.curRole.includes('admin')) {
        this.$message({
          type: 'error',
          message: '当前用户暂无权限添加该组会安排，请联系总管理员/分管理员'
        })
      } else {
        if (!this.selectedSeminarGroup) {
          this.$message({
            type: 'error',
            message: '请先选择汇报组'
          })
        } else {
          const conditionData = {
            'gid': this.selectedSeminarGroup,
            'uid': this.allUsers.find(item => item.name === date.draggedEl.innerText).id,
            'date': this.getMyTime(date.date)
          }
          saveSeminar(conditionData).then((response) => {
            this.handleSelect()
            // this.handleAllSelect()
            const obj = {
              id: response.data,
              gid: this.selectedSeminarGroup,
              roleId: this.allUsers.find(item => item.name === date.draggedEl.innerText).roleId,
              name: date.draggedEl.innerText,
              day: Date.parse(moment(date.dateStr).format()), // 开始时间
              dayEnd: Date.parse(moment(date.dateStr).add(date.draggedEl.lastChild.innerHTML, 'days').format()) // 结束时间
              // dayNum: date.draggedEl.lastChild.innerHTML,
            }
            const index = this.calendarOptions.events.findIndex(item => item.id === obj.id)
            if (index < 0) {
              this.calendarOptions.events.push({
                id: obj.id,
                title: obj.name + ' 组' + obj.gid.toString().padStart(2, '0'),
                start: obj.day,
                end: obj.dayEnd,
                allDay: true,
                backgroundColor: obj.gid === 1 ? this.colors[1] : obj.gid === 2 ? this.colors[2] : obj.gid === 3 ? this.colors[3]
                  : obj.gid === 4 ? this.colors[4] : obj.gid === 5 ? this.colors[5] : obj.gid === 6 ? this.colors[2] : obj.gid === 7 ? this.colors[7] : this.colors[0],
                borderColor: obj.gid === 1 ? this.colors[1] : obj.gid === 2 ? this.colors[6] : obj.gid === 3 ? this.colors[3]
                  : obj.gid === 4 ? this.colors[4] : obj.gid === 5 ? this.colors[5] : obj.gid === 6 ? this.colors[6] : obj.gid === 7 ? this.colors[7] : this.colors[0]
              })
            }
          }).catch(() => {
            this.selectCalendar()
          })
        }
      }
    },
    deleteEvent(clickInfo) {
      if (!this.curRole.includes('admin')) {
        this.$message({
          type: 'error',
          message: '当前用户暂无权限删除该组会安排，请联系总管理员/分管理员'
        })
      } else {
        const deleteId = this.calendarOptions.events.findIndex(item => parseInt(item.id) === parseInt(clickInfo.event.id))
        if (deleteId !== -1) {
          this.$confirm('是否删除该组会记录?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            const ids = []
            ids.push(clickInfo.event.id)
            deleteSeminar(ids).then((response) => {
              this.handleSelect()
              // this.handleAllSelect()
              this.calendarOptions.events.splice(deleteId, 1)
            }).catch(() => {
              this.selectCalendar()
            })
          })
        }
      }
    },
    dragEvent(dragInfo) {
      if (!this.curRole.includes('admin')) {
        this.$message({
          type: 'error',
          message: '当前用户暂无权限调整该组会安排，请联系总管理员/分管理员'
        })
      } else {
        // const calendarItem = this.calendarOptions.events.find(item => parseInt(item.id) === parseInt(dragInfo.event.id))
        const conditionData = {
          'id': dragInfo.event.id,
          'gid': this.selectedSeminarGroup,
          'date': dragInfo.event.startStr
        }
        updateSeminar(conditionData).then((res) => {
          this.handleSelect()
          // this.handleAllSelect()
          this.calendarOptions.events.find(item => parseInt(item.id) === parseInt(dragInfo.event.id)).start = Date.parse(moment(dragInfo.event.startStr).format())
          this.calendarOptions.events.find(item => parseInt(item.id) === parseInt(dragInfo.event.id)).end = Date.parse(moment(dragInfo.event.startStr).format())
          this.calendarOptions.events.find(item => parseInt(item.id) === parseInt(dragInfo.event.id)).title =
              this.allUsers.find(stu => stu.id === res.data.uid).name + ' 组' + this.selectedSeminarGroup.toString().padStart(2, '0')
          this.calendarOptions.events.find(item => parseInt(item.id) === parseInt(dragInfo.event.id)).backgroundColor =
              this.selectedSeminarGroup === 1 ? this.colors[1] : this.selectedSeminarGroup === 2 ? this.colors[2] : this.selectedSeminarGroup === 3 ? this.colors[3]
                : this.selectedSeminarGroup === 4 ? this.colors[4] : this.selectedSeminarGroup === 5 ? this.colors[5] : this.selectedSeminarGroup === 6 ? this.colors[6] : this.selectedSeminarGroup === 7 ? this.colors[7] : this.colors[0]
          this.calendarOptions.events.find(item => parseInt(item.id) === parseInt(dragInfo.event.id)).borderColor =
              this.selectedSeminarGroup === 1 ? this.colors[1] : this.selectedSeminarGroup === 2 ? this.colors[2] : this.selectedSeminarGroup === 3 ? this.colors[3]
                : this.selectedSeminarGroup === 4 ? this.colors[4] : this.selectedSeminarGroup === 5 ? this.colors[5] : this.selectedSeminarGroup === 6 ? this.colors[6] : this.selectedSeminarGroup === 7 ? this.colors[7] : this.colors[0]
        }).catch(() => {
          this.selectCalendar()
        })
      }
    },
    asideHiding() {
      this.asideFlag = !this.asideFlag
      this.asideWidth = this.asideFlag ? '40%' : '10%'
    },
    linkImg(url) {
      window.open(url, '_blank')
    },
    seminarNotice() {
      this.seminarNoticeVisible = true
    },
    getSeminarGroupData() {
      const seminarGroupData = {}
      const today = new Date() // 获取当前日期
      today.setHours(0, 0, 0, 0) // 设置为0时0分0秒0毫秒
      for (var i = 0; i < this.seminarData.length; i++) {
        const seminarDate = new Date(this.seminarData[i].date) // 将字符串日期转换为Date对象
        if (seminarDate > today) { // 比较日期
          const key = `${this.seminarData[i].date}_${this.seminarData[i].gid}`
          if (!seminarGroupData[key]) {
            seminarGroupData[key] = []
          }
          seminarGroupData[key].push(
            {
              "uid": this.seminarData[i].uid,
              "id": this.seminarData[i].id,
            })
        }
      }
      // 将seminarGroupData对象转换为列表
      const seminarGroupList = Object.keys(seminarGroupData).map(key => ({
        name: key,
        ids: seminarGroupData[key].map(item => item.id),
        uids: seminarGroupData[key].map(item => item.uid)
      }))
      // console.log(seminarGroupList)
      return seminarGroupList
    },
    getUserGroup() {
      getUserGroup({}).then((res) => {
        this.userGroupList = res.data
      })
    },
    mailSeminarButton(data) {
      this.mailSeminarForm.ids = data.ids
      this.mailSeminarForm.date = data.name.split('_')[0]
      this.mailSeminarForm.gid = data.name.split('_')[1]
      this.mailSeminarForm.reportUids = data.uids
      this.mailSeminarForm.uids = []
      for (var i = 0; i < this.userGroupList.length; i++) {
        if (this.userGroupList[i].gid === parseInt(data.name.split('_')[1])) {
          this.mailSeminarForm.uids.push(this.userGroupList[i].uid)
        }
      }
      this.mailSeminarVisible = true
    },
    mailSeminarFunction() {
      this.mailSeminarLoading = true
      this.mailSeminarForm.content = this.mailSeminarForm.content.replace(/\n/g, '<br>');
      this.mailSeminarForm.content = '<br>' + this.mailSeminarForm.content;
      const conditionData = {
        'subject': '研讨会通知',
        'date': this.getMyTime(this.mailSeminarForm.date),
        'group': this.toUserGroupName(this.mailSeminarForm.gid),
        'reportUids': this.mailSeminarForm.reportUids,
        'reviewUids': this.mailSeminarForm.uids,
        'link': this.mailSeminarForm.link,
        'place': this.mailSeminarForm.place,
        'content': this.mailSeminarForm.content
      }
      sendSeminarMail(conditionData).then((response) => {
        this.mailSeminarLoading = false
        this.mailSeminarVisible = false
      }).catch(() => {
        setTimeout(() => {
          this.mailSeminarLoading = false
        }, 1000)
      })
    },
    setDate(ids, date) {
      for (var i = 0; i < ids.length; i++) {
        const conditionData = {
          'id': ids[i],
          // 'uid': this.seminarForm.uid,
          'date': this.getMyTime(date),
          // 'title': this.seminarForm.title,
          // 'outline1': this.seminarForm.outline.length > 0 ? this.seminarForm.outline[0].data : '',
          // 'outline2': this.seminarForm.outline.length > 1 ? this.seminarForm.outline[1].data : '',
          // 'outline3': this.seminarForm.outline.length > 2 ? this.seminarForm.outline[2].data : '',
          // 'outline4': this.seminarForm.outline.length > 3 ? this.seminarForm.outline[3].data : '',
          // 'outline5': this.seminarForm.outline.length > 4 ? this.seminarForm.outline[4].data : '',
          // 'outline6': this.seminarForm.outline.length > 5 ? this.seminarForm.outline[5].data : '',
          // 'outline7': this.seminarForm.outline.length > 6 ? this.seminarForm.outline[6].data : '',
          // 'fid': -1
        }
        // console.log(conditionData)
        updateSeminarDate(conditionData).then((response) => {
          this.handleSelect()
        //   this.uploadFile = ''
        //   this.removeFlag = false
        }).catch(() => {
        //   this.removeFlag = false
        })
      }
    }
  }
}
</script>

<style>
.el-scrollbar__wrap {
  overflow-x: hidden;
}

.el-table .cells {
  white-space: pre-line !important;
}

.row-ellipsis{
  white-space: nowrap;   /*强制文字在一行文本框内*/
}

.dashboard-editor-container {
  padding: 32px;
  /* background-color: rgb(240, 242, 245); */
  background-color: rgb(255, 255, 255);
  position: relative;
}

.el-divider-small{
  margin: 2px 0;
  background: 0 0;
  border-top: 1px dashed #e8eaec;
}

.el-table .success-row {
  background: #f0f9eb;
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
.blue {
  background-color: #3788d8;
}
.green{
  background-color: green;
}

.is-selected {
  color: #1989FA;
}

.el-divider--horizontal{
  margin: 5px;
  /* background: 0 0; */
  /* border-top: 1px dashed #e8eaec; */
}

.el-picker-panel, .el-picker-panel__sidebar {
  width: 350px;
}

</style>
