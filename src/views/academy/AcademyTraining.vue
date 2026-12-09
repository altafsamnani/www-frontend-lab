<template>
  <div class="mx-auto max-w-7xl pb-12">
    <LoaderForm v-if="loading" :columns="1" :rows="6" />

    <div v-else-if="!course" class="flex flex-col items-center justify-center py-16 text-center">
      <i class="pi text-surface-400 mb-4 text-4xl" :class="loggedIn ? 'pi-inbox' : 'pi-lock'"></i>
      <h1 class="text-surface-900 dark:text-surface-0 mb-2 text-xl font-semibold">
        {{
          loggedIn ? $t('academy.detail.notFoundTitle') : $t('academy.detail.loginRequiredTitle')
        }}
      </h1>
      <p class="text-surface-600 dark:text-surface-300 mb-6 max-w-xl">
        {{ loggedIn ? $t('academy.detail.notFoundText') : $t('academy.detail.loginRequiredText') }}
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <router-link v-if="!loggedIn" :to="loginRoute">
          <Button>
            <i class="pi pi-sign-in mr-2"></i>
            {{ $t('academy.actions.login') }}
          </Button>
        </router-link>
        <router-link :to="{ name: 'Academy' }">
          <SecondaryButton type="button">
            <i class="pi pi-arrow-left mr-2"></i>
            {{ $t('academy.actions.backToOverview') }}
          </SecondaryButton>
        </router-link>
      </div>
    </div>

    <template v-else>
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <router-link
          :to="{ name: 'Academy' }"
          class="text-surface-500 hover:text-primary-600 dark:text-surface-400 dark:hover:text-primary-400 inline-flex items-center gap-2 text-sm"
        >
          <i class="pi pi-arrow-left text-xs"></i>
          {{ $t('academy.actions.backToOverview') }}
        </router-link>
        <router-link
          v-if="loggedIn"
          :to="{ name: 'AcademyCertificates' }"
          class="text-primary-600 dark:text-primary-400 inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          <i class="pi pi-verified text-xs"></i>
          {{ $t('academy.certificates.link') }}
        </router-link>
      </div>

      <div class="mb-6 flex items-start gap-4">
        <CourseDateBadge :date="isOnline ? null : course.date" />
        <div class="min-w-0">
          <CourseStateTags :course="course" :showPublic="loggedIn" />
          <h1
            class="text-surface-900 dark:text-surface-0 mt-2 text-2xl font-bold tracking-tight md:text-3xl"
          >
            {{ course.title }}
          </h1>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <article class="min-w-0 lg:col-span-2">
          <dl
            class="bg-surface-50 ring-surface-900/5 dark:bg-surface-800/50 grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl p-5 ring-1 sm:grid-cols-2 dark:ring-white/10"
          >
            <div v-for="fact in facts" :key="fact.label" class="flex items-start gap-3">
              <span
                class="bg-primary-600/10 text-primary-600 dark:text-primary-400 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              >
                <i :class="['pi text-sm', fact.icon]"></i>
              </span>
              <div class="min-w-0">
                <dt
                  class="text-surface-500 dark:text-surface-400 text-xs font-medium tracking-wide uppercase"
                >
                  {{ fact.label }}
                </dt>
                <dd
                  class="text-surface-900 dark:text-surface-0 text-sm font-medium"
                  :class="{ 'first-letter:uppercase': fact.capitalize }"
                >
                  {{ fact.value }}
                </dd>
              </div>
            </div>
          </dl>

          <div
            v-if="imageUrl"
            class="bg-surface-100 dark:bg-surface-800 mt-6 overflow-hidden rounded-2xl"
          >
            <img :src="imageUrl" :alt="course.title" class="h-full w-full object-cover" />
          </div>

          <div
            v-if="course.description"
            class="course-body text-surface-700 dark:text-surface-200 mt-6"
            v-html="course.description"
          ></div>

          <div v-if="course.kits.length" class="mt-8">
            <h2 class="text-surface-900 dark:text-surface-0 text-lg font-semibold">
              {{ $t('academy.detail.kitsTitle') }}
            </h2>
            <p class="text-surface-600 dark:text-surface-400 mt-1 text-sm">
              {{ $t('academy.detail.kitsText') }}
            </p>
            <ul class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <li
                v-for="kit in course.kits"
                :key="kit.value"
                class="border-surface-200 dark:border-surface-700 flex items-start gap-3 rounded-xl border p-4"
              >
                <i class="pi pi-box text-primary-600 dark:text-primary-400 mt-0.5"></i>
                <div>
                  <p class="text-surface-900 dark:text-surface-0 font-medium">{{ kit.label }}</p>
                  <p v-if="kit.description" class="text-surface-600 dark:text-surface-400 text-sm">
                    {{ kit.description }}
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </article>

        <aside class="order-first lg:order-none">
          <div
            class="border-surface-200 bg-surface-0 dark:border-surface-700 dark:bg-surface-900 rounded-2xl border p-6 shadow-sm lg:sticky lg:top-24"
          >
            <h2 class="text-surface-900 dark:text-surface-0 text-lg font-semibold">
              {{ $t('academy.register.panelTitle') }}
            </h2>

            <div v-if="panelState === 'guest'" class="mt-4 flex flex-col gap-4">
              <div class="flex items-start gap-3">
                <i class="pi pi-lock text-surface-500 mt-0.5"></i>
                <p class="text-surface-700 dark:text-surface-300 text-sm leading-6">
                  {{ $t('academy.guest.registerNotice') }}
                </p>
              </div>
              <router-link :to="loginRoute">
                <Button class="w-full">
                  <i class="pi pi-sign-in mr-2"></i>
                  {{ $t('academy.actions.login') }}
                </Button>
              </router-link>
              <router-link :to="{ name: 'register-user' }">
                <SecondaryButton type="button" class="w-full">
                  <i class="pi pi-user-plus mr-2"></i>
                  {{ $t('academy.actions.createAccount') }}
                </SecondaryButton>
              </router-link>
              <p class="text-surface-600 dark:text-surface-400 text-sm">
                {{ $t('academy.guest.noCustomer') }}
                <router-link
                  :to="{ name: 'register' }"
                  class="text-primary-600 dark:text-primary-400 font-medium hover:underline"
                >
                  {{ $t('academy.guest.registerCompany') }}
                </router-link>
              </p>
            </div>

            <div v-else-if="panelState === 'registered'" class="mt-4 flex flex-col gap-4">
              <div
                class="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20"
              >
                <i class="pi pi-check-circle mt-0.5 text-lg text-green-600 dark:text-green-400"></i>
                <div>
                  <p class="font-semibold text-green-900 dark:text-green-100">
                    {{ $t('academy.register.registeredTitle') }}
                  </p>
                  <p class="mt-1 text-sm text-green-800 dark:text-green-200">
                    {{
                      isOnline
                        ? $t('academy.register.registeredTextOnline')
                        : $t('academy.register.registeredText')
                    }}
                  </p>
                  <p
                    v-if="myRegistration?.kitName"
                    class="mt-2 text-sm text-green-800 dark:text-green-200"
                  >
                    <i class="pi pi-box mr-1 text-xs"></i>{{ myRegistration.kitName }}
                  </p>
                </div>
              </div>
              <p
                v-if="!canUnregisterSelf && myStatusLabel"
                class="text-surface-600 dark:text-surface-300 text-sm"
              >
                {{ $t('academy.columns.state') }}:
                <span class="text-surface-900 dark:text-surface-0 font-medium">{{
                  myStatusLabel
                }}</span>
              </p>
              <Button
                v-if="canUnregisterSelf"
                severity="danger"
                outlined
                class="w-full"
                @click="confirmUnregisterSelf"
              >
                <i class="pi pi-times mr-2"></i>
                {{ $t('academy.actions.unregister') }}
              </Button>
            </div>

            <div v-else-if="panelState === 'pending'" class="mt-4 flex flex-col gap-4">
              <div
                class="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20"
              >
                <i class="pi pi-clock mt-0.5 text-lg text-orange-600 dark:text-orange-400"></i>
                <div>
                  <p class="font-semibold text-orange-900 dark:text-orange-100">
                    {{ $t('academy.state.pending') }}
                  </p>
                  <p class="mt-1 text-sm text-orange-800 dark:text-orange-200">
                    {{ $t('academy.request.pendingText') }}
                  </p>
                </div>
              </div>
              <div v-if="course.approvers.length">
                <p class="text-surface-900 dark:text-surface-0 text-sm font-medium">
                  {{ $t('academy.request.approversTitle') }}
                </p>
                <ul class="text-surface-700 dark:text-surface-300 mt-2 flex flex-col gap-1 text-sm">
                  <li
                    v-for="approver in visibleApprovers"
                    :key="approver.email"
                    class="flex items-center gap-2"
                  >
                    <i class="pi pi-user text-surface-400 text-xs"></i>{{ approver.name }}
                  </li>
                  <li v-if="hiddenApproversCount > 0" class="text-surface-500">
                    {{ $t('academy.request.moreApprovers', { count: hiddenApproversCount }) }}
                  </li>
                </ul>
              </div>
              <SecondaryButton type="button" class="w-full" @click="confirmUnregisterSelf">
                <i class="pi pi-undo mr-2"></i>
                {{ $t('academy.actions.withdraw') }}
              </SecondaryButton>
            </div>

            <div v-else-if="panelState === 'waitlisted'" class="mt-4 flex flex-col gap-4">
              <div
                class="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20"
              >
                <i class="pi pi-hourglass mt-0.5 text-lg text-orange-600 dark:text-orange-400"></i>
                <div>
                  <p class="font-semibold text-orange-900 dark:text-orange-100">
                    {{
                      course.myWaitlistPosition
                        ? $t('academy.waitlist.panelTitlePosition', {
                            position: course.myWaitlistPosition,
                          })
                        : $t('academy.waitlist.panelTitle')
                    }}
                  </p>
                  <p class="mt-1 text-sm text-orange-800 dark:text-orange-200">
                    {{ $t('academy.waitlist.panelText') }}
                  </p>
                  <p
                    v-if="myRegistration?.kitName"
                    class="mt-2 text-sm text-orange-800 dark:text-orange-200"
                  >
                    <i class="pi pi-box mr-1 text-xs"></i>{{ myRegistration.kitName }}
                  </p>
                </div>
              </div>
              <SecondaryButton type="button" class="w-full" @click="confirmUnregisterSelf">
                <i class="pi pi-undo mr-2"></i>
                {{ $t('academy.waitlist.withdraw') }}
              </SecondaryButton>
            </div>

            <div v-else-if="panelState === 'waitlist'" class="mt-4 flex flex-col gap-4">
              <div
                class="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20"
              >
                <i class="pi pi-hourglass mt-0.5 text-lg text-orange-600 dark:text-orange-400"></i>
                <div>
                  <p class="font-semibold text-orange-900 dark:text-orange-100">
                    {{ $t('academy.register.fullTitle') }}
                  </p>
                  <p class="mt-1 text-sm text-orange-800 dark:text-orange-200">
                    {{ $t('academy.waitlist.joinIntro') }}
                  </p>
                </div>
              </div>
              <CourseAvailability :course="course" />
              <Button class="w-full" size="large" @click="openRegisterDialog(null)">
                <i class="pi pi-hourglass mr-2"></i>
                {{ $t('academy.waitlist.join') }}
              </Button>
            </div>

            <div v-else-if="panelState === 'full'" class="mt-4">
              <div
                class="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20"
              >
                <i class="pi pi-ban mt-0.5 text-lg text-red-600 dark:text-red-400"></i>
                <div>
                  <p class="font-semibold text-red-900 dark:text-red-100">
                    {{ $t('academy.register.fullTitle') }}
                  </p>
                  <p class="mt-1 text-sm text-red-800 dark:text-red-200">
                    {{
                      course.canRegisterOthers
                        ? $t('academy.waitlist.fullOthersText')
                        : $t('academy.register.fullText')
                    }}
                  </p>
                </div>
              </div>
            </div>

            <div v-else-if="panelState === 'register'" class="mt-4 flex flex-col gap-4">
              <p class="text-surface-700 dark:text-surface-300 text-sm leading-6">
                {{ isOnline ? $t('academy.register.introOnline') : $t('academy.register.intro') }}
              </p>
              <CourseAvailability :course="course" />
              <Button class="w-full" size="large" @click="openRegisterDialog(null)">
                <i class="pi pi-check mr-2"></i>
                {{ $t('academy.actions.register') }}
              </Button>
            </div>

            <div v-else-if="panelState === 'request'" class="mt-4 flex flex-col gap-4">
              <p class="text-surface-700 dark:text-surface-300 text-sm leading-6">
                {{ $t('academy.request.intro') }}
              </p>
              <div
                v-if="courseFull"
                class="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20"
              >
                <i class="pi pi-hourglass mt-0.5 text-lg text-orange-600 dark:text-orange-400"></i>
                <p class="text-sm text-orange-800 dark:text-orange-200">
                  {{ $t('academy.waitlist.requestFullNote') }}
                </p>
              </div>
              <div v-if="course.approvers.length">
                <p class="text-surface-900 dark:text-surface-0 text-sm font-medium">
                  {{ $t('academy.request.approversTitle') }}
                </p>
                <ul class="text-surface-700 dark:text-surface-300 mt-2 flex flex-col gap-1 text-sm">
                  <li
                    v-for="approver in visibleApprovers"
                    :key="approver.email"
                    class="flex items-center gap-2"
                  >
                    <i class="pi pi-user text-surface-400 text-xs"></i>{{ approver.name }}
                  </li>
                  <li v-if="hiddenApproversCount > 0" class="text-surface-500">
                    {{ $t('academy.request.moreApprovers', { count: hiddenApproversCount }) }}
                  </li>
                </ul>
              </div>
              <CourseAvailability :course="course" />
              <Button class="w-full" size="large" @click="openRegisterDialog(null)">
                <i class="pi pi-send mr-2"></i>
                {{ $t('academy.actions.request') }}
              </Button>
              <p class="text-surface-500 dark:text-surface-400 text-xs leading-5">
                {{ $t('academy.request.mailNotice') }}
              </p>
            </div>

            <div v-else class="mt-4 flex items-start gap-3">
              <i class="pi pi-info-circle text-surface-500 mt-0.5"></i>
              <i18n-t
                keypath="academy.register.unavailable"
                tag="p"
                class="text-surface-700 dark:text-surface-300 text-sm leading-6"
              >
                <template #email>
                  <a
                    href="mailto:training@osec.nl"
                    class="text-primary-600 dark:text-primary-400 font-medium hover:underline"
                    >training@osec.nl</a
                  >
                </template>
              </i18n-t>
            </div>
          </div>
        </aside>
      </div>

      <section v-if="course.canRegisterOthers" class="mt-12">
        <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div class="max-w-3xl">
            <h2 class="text-surface-900 dark:text-surface-0 text-xl font-bold tracking-tight">
              {{ $t('academy.colleagues.title') }}
            </h2>
            <i18n-t
              keypath="academy.colleagues.help"
              tag="p"
              class="text-surface-600 dark:text-surface-400 mt-1 text-sm leading-6"
            >
              <template #users>
                <router-link
                  :to="{ name: 'users' }"
                  class="text-primary-600 dark:text-primary-400 font-medium hover:underline"
                >
                  {{ $t('academy.colleagues.usersLink') }}
                </router-link>
              </template>
            </i18n-t>
          </div>
          <IconField class="w-full md:w-72">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model.trim="colleagueSearch"
              :placeholder="$t('academy.colleagues.search')"
              class="w-full"
            />
          </IconField>
        </div>

        <div class="mt-4 w-full">
          <DataTable
            :value="filteredColleagues"
            :loading="colleaguesLoading"
            size="small"
            dataKey="userId"
            scrollable
            :paginator="filteredColleagues.length > 10"
            :rows="10"
            :rowsPerPageOptions="[10, 25, 50]"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            :currentPageReportTemplate="
              $t('common.paginatorTemplate', {
                first: '{first}',
                last: '{last}',
                total: '{totalRecords}',
              })
            "
            class="p-datatable-sm"
          >
            <template #empty>
              <div class="text-surface-600 dark:text-surface-400 py-10 text-center">
                {{ $t('academy.colleagues.empty') }}
              </div>
            </template>

            <Column
              field="name"
              :header="$t('academy.columns.name')"
              headerClass="text-xs uppercase"
              class="whitespace-nowrap"
            >
              <template #body="{ data }">
                <span class="font-semibold">{{ data.name }}</span>
                <Tag
                  v-if="user && Number(data.userId) === Number(user.id)"
                  :value="$t('academy.colleagues.you')"
                  severity="secondary"
                  class="ml-2 text-xs"
                />
              </template>
            </Column>
            <Column
              field="email"
              :header="$t('academy.columns.email')"
              headerClass="text-xs uppercase"
              class="whitespace-nowrap"
            >
              <template #body="{ data }">
                <a :href="`mailto:${data.email}`" class="text-primary hover:underline">{{
                  data.email
                }}</a>
              </template>
            </Column>
            <Column
              field="roles"
              :header="$t('academy.columns.role')"
              headerClass="text-xs uppercase"
              class="whitespace-nowrap"
            >
              <template #body="{ data }">
                {{ data.roles.map(roleLabel).join(', ') || '-' }}
              </template>
            </Column>
            <Column
              field="approvalStatus"
              :header="$t('academy.columns.state')"
              headerClass="text-xs uppercase"
              class="whitespace-nowrap"
            >
              <template #body="{ data }">
                <Tag
                  v-if="data.approvalStatus === 'approved'"
                  severity="success"
                  :value="
                    canUnregisterStatus(data.status)
                      ? $t('academy.state.registered')
                      : statusLabel(data.status) || $t('academy.state.registered')
                  "
                  class="text-xs"
                />
                <Tag
                  v-else-if="data.approvalStatus === 'pending'"
                  severity="warn"
                  :value="$t('academy.state.pending')"
                  class="text-xs"
                />
                <Tag
                  v-else-if="data.approvalStatus === 'waitlisted'"
                  severity="info"
                  :value="waitlistLabel(data)"
                  class="text-xs"
                />
                <span v-else class="text-surface-400">—</span>
              </template>
            </Column>
            <Column
              field="kitName"
              :header="$t('academy.columns.kit')"
              headerClass="text-xs uppercase"
              class="whitespace-nowrap"
            >
              <template #body="{ data }">
                {{ data.kitName || '-' }}
              </template>
            </Column>
            <Column
              :header="$t('common.actions')"
              headerClass="text-xs uppercase"
              bodyClass="text-right"
              frozen
              alignFrozen="right"
            >
              <template #body="{ data }">
                <div class="flex justify-end gap-2">
                  <template v-if="data.approvalStatus === 'pending' && data.registrationId">
                    <Button
                      size="small"
                      severity="success"
                      :loading="approvingId === data.registrationId"
                      @click="approveColleague(data)"
                    >
                      <i v-if="approvingId !== data.registrationId" class="pi pi-check mr-1"></i>
                      {{ $t('academy.actions.approve') }}
                    </Button>
                    <Button size="small" severity="secondary" @click="openRejectDialog(data)">
                      <i class="pi pi-times mr-1"></i>
                      {{ $t('academy.actions.reject') }}
                    </Button>
                  </template>
                  <template v-else-if="data.approvalStatus === 'approved' && data.registrationId">
                    <Button
                      v-if="canUnregisterStatus(data.status)"
                      size="small"
                      severity="danger"
                      outlined
                      @click="confirmUnregisterColleague(data)"
                    >
                      {{ $t('academy.actions.unregister') }}
                    </Button>
                  </template>
                  <template v-else-if="data.approvalStatus === 'waitlisted' && data.registrationId">
                    <SecondaryButton
                      type="button"
                      size="small"
                      @click="confirmUnregisterColleague(data)"
                    >
                      {{ $t('academy.waitlist.withdraw') }}
                    </SecondaryButton>
                  </template>
                  <Button v-else size="small" @click="openRegisterDialog(data)">
                    <i v-if="courseFull" class="pi pi-hourglass mr-1"></i>
                    {{ courseFull ? $t('academy.waitlist.join') : $t('academy.actions.register') }}
                  </Button>
                </div>
              </template>
            </Column>
          </DataTable>
        </div>
      </section>

      <CourseRegistrationDialog
        v-model:visible="showRegisterDialog"
        :course="course"
        :participantName="registrationTarget?.name"
        :requestMode="!registrationTarget && panelState === 'request'"
        :waitlistMode="isWaitlistRegistration"
        :submitting="submitting"
        @submit="handleRegister"
      />

      <CourseRejectDialog
        v-model:visible="showRejectDialog"
        :participantName="rejectTarget?.name || ''"
        :participantEmail="rejectTarget?.email"
        :courseTitle="course.title"
        :submitting="submitting"
        @submit="handleReject"
      />

      <Dialog
        v-model:visible="showUnregisterDialog"
        modal
        :header="unregisterDialogTitle"
        :style="{ width: '460px' }"
        :breakpoints="{ '640px': '94vw' }"
      >
        <div class="flex flex-col gap-4">
          <p class="text-surface-700 dark:text-surface-300">{{ unregisterDialogMessage }}</p>
          <div class="bg-surface-100 dark:bg-surface-800 rounded-lg p-4">
            <p class="text-surface-900 dark:text-surface-0 font-semibold">{{ course.title }}</p>
            <p v-if="!isOnline" class="text-surface-500 text-sm">
              {{ formatLongDate(course.date) }} {{ formatTimeRange(course) }}
            </p>
          </div>
        </div>
        <template #footer>
          <SecondaryButton
            type="button"
            :disabled="submitting"
            @click="showUnregisterDialog = false"
          >
            {{ $t('common.cancel') }}
          </SecondaryButton>
          <Button
            severity="danger"
            :loading="submitting"
            :disabled="submitting"
            @click="handleUnregister"
          >
            {{ unregisterDialogAction }}
          </Button>
        </template>
      </Dialog>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useRoute } from 'vue-router'
  import { useI18n } from 'vue-i18n'
  import Button from 'primevue/button'
  import Tag from 'primevue/tag'
  import Dialog from 'primevue/dialog'
  import DataTable from 'primevue/datatable'
  import Column from 'primevue/column'
  import InputText from 'primevue/inputtext'
  import IconField from 'primevue/iconfield'
  import InputIcon from 'primevue/inputicon'
  import SecondaryButton from '@/volt/SecondaryButton.vue'
  import LoaderForm from '@/components/icons/LoaderForm.vue'
  import CourseDateBadge from '@/components/academy/CourseDateBadge.vue'
  import CourseStateTags from '@/components/academy/CourseStateTags.vue'
  import CourseAvailability from '@/components/academy/CourseAvailability.vue'
  import CourseRegistrationDialog from '@/components/academy/CourseRegistrationDialog.vue'
  import CourseRejectDialog from '@/components/academy/CourseRejectDialog.vue'
  import { useAuthStore, isLoggedIn } from '@/stores/auth'
  import { useCoursesStore } from '@/stores/courses'
  import { useNotifyStore, NotificationType } from '@/stores/notify'
  import { useCourseFormat } from '@/composables/useCourseFormat'
  import type {
    CourseColleague,
    CourseFact,
    CourseMutationResult,
    CourseRegistrationForm,
    CourseRegistrationInput,
    CourseRegistrationTarget,
    CourseRejectForm,
    CourseRequestTarget,
    CourseUnregisterTarget,
  } from '@/types/Course'

  const { t, te } = useI18n()
  const route = useRoute()
  const authStore = useAuthStore()
  const coursesStore = useCoursesStore()
  const notifyStore = useNotifyStore()
  const { user } = storeToRefs(authStore)
  const { course, colleagues } = storeToRefs(coursesStore)
  const {
    formatLongDate,
    formatTimeRange,
    roleLabel,
    statusLabel,
    canUnregisterStatus,
    isCourseFull,
    hasWaitlistOption,
  } = useCourseFormat()

  const maxVisibleApprovers = 5

  const loading = ref(true)
  const colleaguesLoading = ref(false)
  const submitting = ref(false)
  const approvingId = ref<number | null>(null)
  const colleagueSearch = ref('')
  const showRegisterDialog = ref(false)
  const showRejectDialog = ref(false)
  const showUnregisterDialog = ref(false)
  const registrationTarget = ref<CourseRegistrationTarget | null>(null)
  const rejectTarget = ref<CourseRequestTarget | null>(null)
  const unregisterTarget = ref<CourseUnregisterTarget | null>(null)

  const courseId = computed(() => route.params.id as string)

  const loggedIn = computed(() => !!user.value || isLoggedIn())

  const loginRoute = computed(() => ({ name: 'login', query: { redirect: route.fullPath } }))

  const isOnline = computed(() => course.value?.type === 'online')

  const courseFull = computed(() => (course.value ? isCourseFull(course.value) : false))

  const imageUrl = computed(
    () => course.value?.images?.[0]?.urlFull || course.value?.images?.[0]?.url || ''
  )

  const myRegistration = computed(() => {
    return (
      course.value?.registrations?.find(
        (item) => Number(item.id) === Number(course.value?.myRegistrationId)
      ) || null
    )
  })

  const canUnregisterSelf = computed(
    () => !myRegistration.value || canUnregisterStatus(myRegistration.value.status)
  )

  const myStatusLabel = computed(() => statusLabel(myRegistration.value?.status))

  const panelState = computed(() => {
    if (!course.value) return 'unavailable'
    if (!loggedIn.value) return 'guest'
    if (course.value.myApprovalStatus === 'approved') return 'registered'
    if (course.value.myApprovalStatus === 'pending') return 'pending'
    if (course.value.myApprovalStatus === 'waitlisted') return 'waitlisted'
    if (course.value.canJoinWaitlist) return 'waitlist'
    if (courseFull.value && !course.value.canRequest) return 'full'
    if (course.value.canRegister) return 'register'
    if (course.value.canRequest) return 'request'
    return 'unavailable'
  })

  const isWaitlistRegistration = computed(() => {
    if (!course.value || !courseFull.value) return false
    return registrationTarget.value ? true : course.value.canJoinWaitlist
  })

  const unregisterDialogTitle = computed(() => {
    if (unregisterTarget.value?.waitlisted) return t('academy.waitlist.withdrawTitle')
    if (unregisterTarget.value?.pending) return t('academy.unregister.withdrawTitle')
    return t('academy.unregister.title')
  })

  const unregisterDialogMessage = computed(() => {
    const target = unregisterTarget.value
    if (!target) return ''
    if (target.waitlisted) {
      return target.name
        ? t('academy.waitlist.withdrawMessageColleague', { name: target.name })
        : t('academy.waitlist.withdrawMessage')
    }
    if (target.name) return t('academy.unregister.messageColleague', { name: target.name })
    if (target.pending) return t('academy.unregister.withdrawMessage')
    return t('academy.unregister.message')
  })

  const unregisterDialogAction = computed(() => {
    if (unregisterTarget.value?.waitlisted) return t('academy.waitlist.withdraw')
    if (unregisterTarget.value?.pending) return t('academy.actions.withdraw')
    return t('academy.actions.unregister')
  })

  const visibleApprovers = computed(() =>
    (course.value?.approvers || []).slice(0, maxVisibleApprovers)
  )

  const hiddenApproversCount = computed(() =>
    Math.max((course.value?.approvers || []).length - maxVisibleApprovers, 0)
  )

  const typeLabel = computed(() => {
    const type = course.value?.type
    if (!type) return ''
    return te(`config.course_types.${type}`) ? t(`config.course_types.${type}`) : type
  })

  const facts = computed<CourseFact[]>(() => {
    if (!course.value) return []
    const items: CourseFact[] = [
      { icon: 'pi-graduation-cap', label: t('academy.facts.type'), value: typeLabel.value },
    ]
    if (isOnline.value) {
      items.push({
        icon: 'pi-calendar',
        label: t('academy.facts.date'),
        value: t('academy.anytime'),
      })
    } else {
      items.push({
        icon: 'pi-calendar',
        label: t('academy.facts.date'),
        value: formatLongDate(course.value.date),
        capitalize: true,
      })
      if (course.value.timeFrom) {
        items.push({
          icon: 'pi-clock',
          label: t('academy.facts.time'),
          value: formatTimeRange(course.value),
        })
      }
    }
    if (course.value.location) {
      items.push({
        icon: 'pi-map-marker',
        label: t('academy.facts.location'),
        value: course.value.location,
      })
    }
    if (course.value.trainer) {
      items.push({
        icon: 'pi-user',
        label: t('academy.facts.trainer'),
        value: course.value.trainer,
      })
    }
    if (courseFull.value) {
      items.push({
        icon: 'pi-ticket',
        label: t('academy.facts.seats'),
        value: hasWaitlistOption(course.value)
          ? t('academy.seats.fullWaitlist')
          : t('academy.seats.full'),
      })
    } else if (course.value.seatsLeft !== null) {
      items.push({
        icon: 'pi-ticket',
        label: t('academy.facts.seats'),
        value: t('academy.seats.left', { count: course.value.seatsLeft }, course.value.seatsLeft),
      })
    }
    return items
  })

  const colleagueRank = (item: CourseColleague): number => {
    if (item.approvalStatus === 'pending') return 0
    if (item.approvalStatus === 'approved') return 1
    if (item.approvalStatus === 'waitlisted') return 2
    return 3
  }

  const waitlistPosition = (colleague: CourseColleague): number | null => {
    const registration = course.value?.registrations?.find(
      (item) => Number(item.id) === Number(colleague.registrationId)
    )
    return registration?.waitlistPosition ?? null
  }

  const waitlistLabel = (colleague: CourseColleague): string => {
    const position = waitlistPosition(colleague)
    return position
      ? t('academy.waitlist.statePosition', { position })
      : t('academy.waitlist.state')
  }

  const filteredColleagues = computed(() => {
    const search = colleagueSearch.value.toLowerCase()
    return colleagues.value
      .filter(
        (item) =>
          !search ||
          item.name.toLowerCase().includes(search) ||
          item.email.toLowerCase().includes(search)
      )
      .sort((a, b) => colleagueRank(a) - colleagueRank(b) || a.name.localeCompare(b.name))
  })

  const loadColleagues = async () => {
    if (!course.value?.canRegisterOthers) return
    colleaguesLoading.value = true
    await coursesStore.fetchColleagues(courseId.value)
    colleaguesLoading.value = false
  }

  const refresh = async () => {
    await coursesStore.fetchCourse(courseId.value)
    await loadColleagues()
  }

  const loadCourse = async () => {
    loading.value = true
    coursesStore.clearCourse()
    await coursesStore.fetchCourse(courseId.value)
    loading.value = false
    await loadColleagues()
  }

  const isRejected = (result: CourseMutationResult): boolean => {
    if (!result.reason) return false
    notifyStore.notify(
      result.message || t('academy.messages.actionFailed'),
      NotificationType.Warning
    )
    return true
  }

  const openRegisterDialog = (colleague: CourseColleague | null) => {
    registrationTarget.value = colleague ? { userId: colleague.userId, name: colleague.name } : null
    showRegisterDialog.value = true
  }

  const handleRegister = async (form: CourseRegistrationForm) => {
    const target = registrationTarget.value
    const input: CourseRegistrationInput = {}
    if (target?.userId) input.userId = target.userId
    if (form.courseKitId) input.courseKitId = form.courseKitId
    if (form.comments) input.comments = form.comments

    const wasWaitlist = isWaitlistRegistration.value
    submitting.value = true
    const result = await coursesStore.registerForCourse(courseId.value, input)
    submitting.value = false
    showRegisterDialog.value = false
    await refresh()
    if (isRejected(result)) return

    if (target && wasWaitlist) {
      notifyStore.notify(
        t('academy.waitlist.messages.colleagueJoined', { name: target.name }),
        NotificationType.Success
      )
    } else if (target) {
      notifyStore.notify(
        t('academy.messages.colleagueRegistered', { name: target.name }),
        NotificationType.Success
      )
    } else if (course.value?.myApprovalStatus === 'waitlisted') {
      notifyStore.notify(t('academy.waitlist.messages.joined'), NotificationType.Success)
    } else if (course.value?.myApprovalStatus === 'pending') {
      notifyStore.notify(t('academy.messages.requestSent'), NotificationType.Success)
    } else {
      notifyStore.notify(t('academy.messages.registered'), NotificationType.Success)
    }
  }

  const confirmUnregisterSelf = () => {
    if (!course.value?.myRegistrationId) return
    unregisterTarget.value = {
      registrationId: course.value.myRegistrationId,
      name: null,
      pending: course.value.myApprovalStatus === 'pending',
      waitlisted: course.value.myApprovalStatus === 'waitlisted',
    }
    showUnregisterDialog.value = true
  }

  const confirmUnregisterColleague = (colleague: CourseColleague) => {
    if (!colleague.registrationId) return
    unregisterTarget.value = {
      registrationId: colleague.registrationId,
      name: colleague.name,
      pending: false,
      waitlisted: colleague.approvalStatus === 'waitlisted',
    }
    showUnregisterDialog.value = true
  }

  const handleUnregister = async () => {
    const target = unregisterTarget.value
    if (!target) return

    submitting.value = true
    const result = await coursesStore.unregisterFromCourse(courseId.value, target.registrationId)
    submitting.value = false
    showUnregisterDialog.value = false
    await refresh()
    if (isRejected(result)) return

    if (target.waitlisted && target.name) {
      notifyStore.notify(
        t('academy.waitlist.messages.colleagueWithdrawn', { name: target.name }),
        NotificationType.Success
      )
    } else if (target.waitlisted) {
      notifyStore.notify(t('academy.waitlist.messages.withdrawn'), NotificationType.Success)
    } else if (target.name) {
      notifyStore.notify(
        t('academy.messages.colleagueUnregistered', { name: target.name }),
        NotificationType.Success
      )
    } else if (target.pending) {
      notifyStore.notify(t('academy.messages.requestWithdrawn'), NotificationType.Success)
    } else {
      notifyStore.notify(t('academy.messages.unregistered'), NotificationType.Success)
    }
  }

  const approveColleague = async (colleague: CourseColleague) => {
    if (!colleague.registrationId) return

    approvingId.value = colleague.registrationId
    const result = await coursesStore.approveRequest(colleague.registrationId)
    approvingId.value = null
    await refresh()
    if (isRejected(result)) return
    notifyStore.notify(
      t('academy.messages.requestApproved', { name: colleague.name }),
      NotificationType.Success
    )
  }

  const openRejectDialog = (colleague: CourseColleague) => {
    if (!colleague.registrationId || !course.value) return
    rejectTarget.value = {
      id: colleague.registrationId,
      name: colleague.name,
      email: colleague.email,
      courseTitle: course.value.title,
    }
    showRejectDialog.value = true
  }

  const handleReject = async (form: CourseRejectForm) => {
    const target = rejectTarget.value
    if (!target) return

    submitting.value = true
    const result = await coursesStore.rejectRequest(target.id, { reason: form.reason || null })
    submitting.value = false
    showRejectDialog.value = false
    await refresh()
    if (isRejected(result)) return
    notifyStore.notify(
      t('academy.messages.requestRejected', { name: target.name }),
      NotificationType.Success
    )
  }

  watch(courseId, async (id, previous) => {
    if (route.name !== 'AcademyTraining' || id === previous) return
    await loadCourse()
  })

  onMounted(async () => {
    await loadCourse()
  })

  onUnmounted(() => {
    coursesStore.clearCourse()
  })
</script>

<style scoped>
  .course-body :deep(p) {
    margin-bottom: 1rem;
    line-height: 1.7;
  }

  .course-body :deep(h1),
  .course-body :deep(h2),
  .course-body :deep(h3),
  .course-body :deep(h4) {
    font-weight: 600;
    margin: 1.5rem 0 0.75rem;
  }

  .course-body :deep(h1) {
    font-size: 1.5rem;
  }

  .course-body :deep(h2) {
    font-size: 1.25rem;
  }

  .course-body :deep(h3) {
    font-size: 1.125rem;
  }

  .course-body :deep(ul),
  .course-body :deep(ol) {
    margin: 0 0 1rem 1.5rem;
  }

  .course-body :deep(ul) {
    list-style: disc;
  }

  .course-body :deep(ol) {
    list-style: decimal;
  }

  .course-body :deep(li) {
    margin-bottom: 0.25rem;
    line-height: 1.7;
  }

  .course-body :deep(a) {
    color: var(--p-primary-500);
    text-decoration: underline;
  }

  .course-body :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: 0.5rem;
    margin: 1rem 0;
  }

  .course-body :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 1rem 0;
  }

  .course-body :deep(td),
  .course-body :deep(th) {
    border: 1px solid var(--p-surface-200);
    padding: 0.5rem;
    vertical-align: top;
  }

  .course-body :deep(iframe) {
    max-width: 100%;
  }
</style>
