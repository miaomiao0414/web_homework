<template>
  <div class="app-container">
    <!--搜索表单-->
    <el-form :inline="true" :model="searchClass" class="demo-form-inline">
      <el-form-item label="班级名称">
        <el-input v-model="searchClass.className" placeholder="请输入班级名称"></el-input>
      </el-form-item>

      <el-form-item label="结课时间">
        <el-date-picker v-model="dateRange" clearable value-format="yyyy-MM-dd" type="daterange" placeholder="选择时间"
          range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
          style="width: 400px; margin-left: 20px"></el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
      </el-form-item>
    </el-form>


    <!-- 按钮 -->
    <el-row>
      <el-button type="primary" size="medium" @click="handleAdd">+ 新增班级</el-button>
    </el-row>

    <!-- 添加/编辑班级对话框表单 -->
    <el-dialog :title="classInfo.id ? '编辑班级' : '新增班级'" :visible.sync="dialogVisible" width="30%" @close="resetForm">
      <el-form ref="classForm" :model="classInfo" :rules="rules" label-width="100px" size="mini">

        <el-form-item label="班级名称" prop="className">
          <el-input v-model="classInfo.className" placeholder="请输入班级名称，如：2024第01期10班" clearable></el-input>
        </el-form-item>

        <el-form-item label="班级教室" prop="classroom">
          <el-input v-model="classInfo.classroom" placeholder="请填写班级教室" clearable></el-input>
        </el-form-item>



        <el-form-item label="开课时间" prop="startDate">
          <el-date-picker v-model="classInfo.startDate" type="date" placeholder="请选择开课时间" value-format="yyyy-MM-dd"
            style="width:100%" :picker-options="beginDatePickerOptions">
          </el-date-picker>
        </el-form-item>

        <el-form-item label="结课时间" prop="endDate">
          <el-date-picker v-model="classInfo.endDate" type="date" placeholder="请选择结课时间" value-format="yyyy-MM-dd"
            style="width:100%" :picker-options="endDatePickerOptions">
          </el-date-picker>
        </el-form-item>

        <el-form-item label="班主任" prop="headTeacherId" required>
          <el-select v-model="classInfo.headTeacherId" placeholder="请选择班主任" style="width:100%" clearable filterable>
            <el-option v-for="teacher in teacherList" :key="teacher.id" :label="teacher.name" :value="teacher.id">
              <span>{{ teacher.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ teacher.id }}</span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitForm">提交</el-button>
          <el-button @click="dialogVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <!--表格-->
    <template>
      <el-table :data="tableData" style="width: 100%" border>
        <el-table-column type="index" width="100" label="序号" header-align="center" align="center"></el-table-column>
        <el-table-column prop="className" label="班级名称" align="center"></el-table-column>
        <el-table-column prop="classroom" label="班级教室" align="center"></el-table-column>
        <el-table-column prop="headTeacherName" label="班主任" align="center">
          <template slot-scope="scope">
            {{ scope.row.headTeacherName || '未分配' }}
          </template>
        </el-table-column>


        <el-table-column align="center" label="开课时间">
          <template slot-scope="scope">
            {{ scope.row.startDate }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="结课时间">
          <template slot-scope="scope">
            {{ scope.row.endDate }}
          </template>
        </el-table-column>

        <el-table-column align="center" label="操作">
          <template slot-scope="scope">
            <el-button type="primary" size="small" @click="editClass(scope.row.id)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteClass(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!--分页工具条-->
    <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :background="background"
      :current-page="currentPage" :page-sizes="[5, 10, 15, 20]" :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper" :total="totalCount">
    </el-pagination>
  </div>
</template>


<script>
import { page, add, update, deleteById, getById } from "@/api/classes.js";
import { getTeacherList } from "@/api/emp.js";


export default {
  data() {
    return {
      background: true,
      pageSize: 5,
      totalCount: 0,
      currentPage: 1,
      dialogVisible: false,

      searchClass: {
        className: "",
      },

      dateRange: [],
      tableData: [],
      classInfo: {},
      teacherList: [], // 存储班主任列表

      // 表单验证规则
      rules: {
        className: [
          { required: true, message: '请输入班级名称', trigger: 'blur' }
        ],
        // classroom: [
        //   { required: true, message: '请输入班级教室', trigger: 'blur' }
        // ],
        headTeacherId: [
          { required: true, message: '请选择班主任', trigger: 'change' }
        ],
        startDate: [
          { required: true, message: '请选择开课时间', trigger: 'change' }
        ],
        endDate: [
          { required: true, message: '请选择结课时间', trigger: 'change' }
        ]
      },

      // 新增日期选择器选项
      beginDatePickerOptions: {
        disabledDate: (time) => {
          if (this.classInfo.endDate) {
            return time.getTime() > new Date(this.classInfo.endDate).getTime();
          }
          return false;
        }
      },
      endDatePickerOptions: {
        disabledDate: (time) => {
          if (this.classInfo.beginDate) {
            return time.getTime() < new Date(this.classInfo.beginDate).getTime();
          }
          return false;
        }
      }
    };
  },

  mounted() {
    this.getPageData();
    this.fetchTeacherList();
  },

  methods: {

    // 查询方法
    onSubmit() {
      this.currentPage = 1;
      this.getPageData();
    },
    // 获取班主任列表
    async fetchTeacherList() {
      try {
        const res = await getTeacherList();
        if (res.data.code === 1) {
          this.teacherList = res.data.data || [];
        } else {
          this.$message.error(res.data.msg || "获取班主任列表失败");
        }
      } catch (error) {
        this.$message.error("请求班主任列表出错");
        console.error("获取班主任列表错误:", error);
      }
    },

    // 新增班级
    handleAdd() {
      this.dialogVisible = true;
      this.classInfo = {
        headTeacherId: '',
        beginDate: '',
        endDate: ''
      };
    },

    // 获取分页数据
    async getPageData() {
      try {
        const params = {
          page: this.currentPage || 1, // 默认值
          pageSize: this.pageSize || 10, // 默认值
          className: this.searchClass.className || undefined, // 确保是字符串或undefined
          begin: this.dateRange?.[0] || undefined, // 使用可选链操作符
          end: this.dateRange?.[1] || undefined
        };

        // 过滤掉undefined的参数
        const filteredParams = Object.fromEntries(
          Object.entries(params).filter(([_, v]) => v !== undefined)
        );

        const res = await page(filteredParams);
        if (res.data.code === 1) {
          this.tableData = res.data.data?.rows || [];
          this.totalCount = res.data.data?.total || 0;
        } else {
          this.$message.error(res.data.msg || "获取班级列表失败");
        }
      } catch (error) {
        this.$message.error("请求班级列表出错");
        console.error("获取班级列表错误:", error);
      }
    },

    // 表单提交
    submitForm() {
      this.$refs.classForm.validate(async (valid) => {
        if (!valid) return;

        try {
          const isEdit = !!this.classInfo.id;
          const operation = isEdit ? update(this.classInfo) : add(this.classInfo);
          const res = await operation;

          if (res.data.code === 1) {
            this.$message.success(isEdit ? "更新成功" : "添加成功");
            this.dialogVisible = false;
            this.getPageData();
          } else {
            this.$message.error(res.data.msg || (isEdit ? "更新失败" : "添加失败"));
          }
        } catch (error) {
          this.$message.error("操作失败");
          console.error("保存班级错误:", error);
        }
      });
    },

    // 编辑班级
    async editClass(id) {
      try {
        this.dialogVisible = true;
        const res = await getById(id);
        if (res.data.code === 1) {
          this.classInfo = {
            ...res.data.data,
            // 确保日期格式正确
            startDate: res.data.data.startDate || '',
            endDate: res.data.data.endDate || ''
          };
        } else {
          this.$message.error(res.data.msg || "获取班级详情失败");
        }
      } catch (error) {
        this.$message.error("请求班级详情出错");
        console.error("获取班级详情错误:", error);
      }
    },

    // 重置表单
    resetForm() {
      this.$refs.classForm?.resetFields();
    },

    // 删除班级
    deleteClass(id) {
      this.$confirm("此操作将删除该班级, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        deleteById(id).then((resp) => {
          if (resp.data.code === 1) {
            this.$message.success("删除成功");
            this.getPageData();
          } else {
            this.$message.error(resp.data.msg || "删除失败");
          }
        });
      }).catch(() => {
        this.$message.info("已取消删除");
      });
    },

    // 分页相关方法
    handleSizeChange(val) {
      this.pageSize = val;
      this.getPageData();
    },

    handleCurrentChange(val) {
      this.currentPage = val;
      this.getPageData();
    }
  }
};
</script>

<style>
/* 保持原有样式不变 */
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
}
</style>