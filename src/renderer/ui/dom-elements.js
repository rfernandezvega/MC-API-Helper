// Fichero: src/renderer/ui/dom-elements.js
// Descripción: Centraliza las referencias al DOM en un objeto que se inicializa
// de forma segura después de que el DOM esté completamente cargado.

const elements = {};

export function init() {
    // --- 1. Elementos Globales y Modales ---
    elements.appContainer = document.querySelector('.app-container');
    elements.loaderOverlay = document.getElementById('loader-overlay');
    elements.loaderText = document.getElementById('loader-text');
    elements.licenseModal = document.getElementById('license-modal-overlay');
    elements.licenseStatusMessage = document.getElementById('license-status-message');
    elements.customAlertModal = document.getElementById('custom-alert-modal');
    elements.customAlertMessage = document.getElementById('custom-alert-message');
    elements.customAlertCloseBtn = document.getElementById('custom-alert-close-btn');
    elements.customConfirmModal = document.getElementById('custom-confirm-modal');
    elements.choiceModal = document.getElementById('choice-modal');
    elements.choiceModalTitle = document.getElementById('choice-modal-title');
    elements.choiceModalMessage = document.getElementById('choice-modal-message');
    elements.choiceModalActions = document.getElementById('choice-modal-actions');
    elements.customConfirmMessage = document.getElementById('custom-confirm-message');
    elements.customConfirmOkBtn = document.getElementById('custom-confirm-ok-btn');
    elements.customConfirmCancelBtn = document.getElementById('custom-confirm-cancel-btn');
    elements.importModal = document.getElementById('import-modal');
    elements.pasteDataArea = document.getElementById('paste-data-area');
    elements.processPasteBtn = document.getElementById('process-paste-btn');
    elements.cancelPasteBtn = document.getElementById('cancel-paste-btn');
    elements.delimiterSelect = document.getElementById('delimiter-select');
    elements.customDelimiterInput = document.getElementById('custom-delimiter-input');
    elements.journeyFlowModal = document.getElementById('journey-flow-modal');
    elements.journeyFlowContent = document.getElementById('journey-flow-content');
    elements.closeFlowBtn = document.getElementById('close-flow-btn');
    elements.copyFlowBtn = document.getElementById('copyFlowBtn');
    elements.checkboxSelectModal = document.getElementById('checkbox-select-modal');
    elements.checkboxSelectTitle = document.getElementById('checkbox-select-title');
    elements.checkboxSelectOptions = document.getElementById('checkbox-select-options');
    elements.checkboxSelectOkBtn = document.getElementById('checkbox-select-ok-btn');
    elements.checkboxSelectCancelBtn = document.getElementById('checkbox-select-cancel-btn');

    // --- 2. Navegación y Barras Laterales ---
    elements.mainMenu = document.getElementById('main-menu');
    // Buscador Ctrl+F (find-in-view.js)
    elements.findBox = document.getElementById('find-in-page-box');
    elements.findInput = document.getElementById('find-input');
    elements.findResults = document.getElementById('find-results');
    elements.findPrevBtn = document.getElementById('find-prev');
    elements.findNextBtn = document.getElementById('find-next');
    elements.findCloseBtn = document.getElementById('find-close');
    elements.changelogList = document.getElementById('changelog-list');
    elements.allSections = document.querySelectorAll('#main-content > .section');
    elements.clientSelectorBtn = document.getElementById('clientSelectorBtn');
    elements.clientSelectorLabel = document.getElementById('clientSelectorLabel');
    elements.loginStatusEl = document.getElementById('login-status');
    elements.tabButtons = document.querySelectorAll('.tab-button');
    elements.tabContents = document.querySelectorAll('.tab-content');
    elements.collapsibleHeaders = document.querySelectorAll('.collapsible-header');

    // --- 3. Panel de Logs (Drawer inferior) ---
    elements.toggleLogBtn = document.getElementById('toggleLogBtn');
    elements.closeLogBtn = document.getElementById('closeLogBtn');
    elements.logDrawer = document.getElementById('log-sidebar');
    elements.logDrawerBackdrop = document.getElementById('log-drawer-backdrop');
    elements.logHeaderTitle = document.getElementById('log-header-title');
    elements.downloadLogBtn = document.getElementById('downloadLogBtn');
    elements.logMessagesEl = document.getElementById('log-messages');
    elements.logTranscriptEl = document.getElementById('log-transcript');

    // --- 4. Sección: Configuración de Cuentas ---
    elements.clientNameInput = document.getElementById('clientName');            // clave de caché del contexto activo (cliente+BU), oculto
    elements.configClientNameInput = document.getElementById('configClientName'); // nombre del cliente en el formulario (crear/editar)
    elements.savedConfigsSelect = document.getElementById('savedConfigs');
    elements.buListTbody = document.getElementById('bu-list-tbody');
    elements.syncBuBtn = document.getElementById('syncBuBtn');
    elements.authUriInput = document.getElementById('authUri');
    elements.clientIdInput = document.getElementById('clientId');
    elements.clientSecretInput = document.getElementById('clientSecret');
    elements.copyApiConfigBtn = document.getElementById('copyApiConfigBtn');
    elements.businessUnitInput = document.getElementById('businessUnit');  // MID principal (formulario/guardado)
    elements.activeMidInput = document.getElementById('activeMid');         // MID de la BU activa (account_id)
    elements.tokenField = document.getElementById('token');
    elements.soapUriInput = document.getElementById('soapUri');
    elements.restUriInput = document.getElementById('restUri');
    elements.stackKeyInput = document.getElementById('stackKey');
    elements.saveConfigBtn = document.getElementById('saveConfigBtn');
    elements.loginBtn = document.getElementById('loginBtn');
    elements.logoutBtn = document.getElementById('logoutBtn');
    elements.sendsConfigTbody = document.getElementById('sends-config-tbody');
    elements.addSendConfigRowBtn = document.getElementById('addSendConfigRowBtn');
    elements.importDvConfigBtn = document.getElementById('importDvConfigBtn');
    elements.exportDvConfigBtn = document.getElementById('exportDvConfigBtn');
    // Canales WhatsApp (por BU) en la vista de Configuración de Cuentas
    elements.addWaChannelBtn = document.getElementById('addWaChannelBtn');
    elements.waChannelsTbody = document.getElementById('wa-channels-tbody');
    elements.waConsoleLink = document.getElementById('wa-console-link');

    // --- 5.0 Sección: Data Extensions ---
    elements.gestionDeUnificadaSection = document.getElementById('gestion-de-unificada-section');
    elements.headerActionsCreacion = document.getElementById('header-actions-creacion');
    elements.headerActionsConfigCampos = document.getElementById('header-actions-config-campos');
    elements.headerActionsGestionCampos = document.getElementById('header-actions-gestion-campos');

    // --- 5. Sección: Creación de Data Extension ---
    elements.deNameInput = document.getElementById('deName');
    elements.deDescriptionInput = document.getElementById('deDescription');
    elements.deExternalKeyInput = document.getElementById('deExternalKey');
    elements.deFolderInput = document.getElementById('deFolder');
    elements.selectDEFolderBtn = document.getElementById('selectDEFolderBtn');
    elements.isSendableCheckbox = document.getElementById('isSendable');
    elements.subscriberKeyFieldSelect = document.getElementById('subscriberKeyField');
    elements.subscriberKeyTypeInput = document.getElementById('subscriberKeyType');
    elements.createDEBtn = document.getElementById('createDE');

    // --- 6. Sección: Configuración de Campos (Tabla Principal) ---
    elements.fieldsTableBody = document.querySelector('#myTable tbody');
    elements.addFieldBtn = document.getElementById('addFieldBtn');
    elements.createDummyFieldsBtn = document.getElementById('createDummyFieldsBtn');
    elements.createFieldsBtn = document.getElementById('createFieldsBtn');
    elements.clearFieldsBtn = document.getElementById('clearFieldsBtn');
    elements.moveUpBtn = document.getElementById('moveUp');
    elements.moveDownBtn = document.getElementById('moveDown');
    elements.importFieldsBtn = document.getElementById('importFieldsBtn');
    elements.downloadFieldsCsvBtn = document.getElementById('downloadFieldsCsvBtn');

    // --- 7. Sección: Gestión de Campos (Recuperar/Borrar) ---
    elements.recExternalKeyInput = document.getElementById('recExternalKey');
    elements.recCategoryIdInput = document.getElementById('recCategoryId');
    elements.selectDEFolderForDocBtn = document.getElementById('selectDEFolderForDocBtn');
    elements.targetFieldSelect = document.getElementById('targetFieldSelect');
    elements.getFieldsBtn = document.getElementById('getFields');
    elements.documentDEsBtn = document.getElementById('documentDEsBtn');
    elements.deleteFieldBtn = document.getElementById('deleteField');

    // --- 8. Sección: Buscadores ---

    // --- 8a. Pestaña: Data Extensions ---
    elements.deSearchProperty = document.getElementById('deSearchProperty');
    elements.deSearchValue = document.getElementById('deSearchValue');
    elements.searchDEBtn = document.getElementById('searchDEBtn');
    elements.deSearchResultsTbody = document.querySelector('#de-search-results-tbody');
    elements.deSearchResultsTitle = document.getElementById('de-search-results-title');
    elements.deUsageBtn = document.getElementById('deUsageBtn');
    elements.downloadDeSearchCsvBtn = document.getElementById('downloadDeSearchCsvBtn');
    elements.deSharedToggle = document.getElementById('deSharedToggle');

    // --- 8b. Usos de la DE seleccionada (dentro de la pestaña Data Extensions) ---
    elements.deUsagePanel = document.getElementById('deUsagePanel');
    elements.deUsageTitle = document.getElementById('deUsageTitle');
    elements.deUsageTabs = document.getElementById('deUsageTabs');
    elements.deUsageCacheBar = document.getElementById('deUsageCacheBar');
    elements.deUsageContent = document.getElementById('deUsageContent');
    elements.downloadDeUsageCsvBtn = document.getElementById('downloadDeUsageCsvBtn');

    // --- 8c. Pestaña: Clientes ---
    elements.deSelectionBlock = document.getElementById('de-selection-block');
    elements.deSelectionTable = document.getElementById('de-selection-table');
    elements.selectAllDEsCheckbox = document.getElementById('selectAllDEsCheckbox');
    elements.searchSelectedDEsBtn = document.getElementById('searchSelectedDEsBtn');
    elements.customerSearchValue = document.getElementById('customerSearchValue');
    elements.searchCustomerBtn = document.getElementById('searchCustomerBtn');
    elements.customerSearchTbody = document.getElementById('customer-search-tbody');
    elements.customerSearchResultsTitle = document.getElementById('customer-search-results-title');
    elements.selectTablesBtn = document.getElementById('selectTablesBtn');
    elements.getCustomerJourneysBtn = document.getElementById('getCustomerJourneysBtn');
    elements.ejectCustomerFromJourneysBtn = document.getElementById('ejectCustomerFromJourneysBtn');
    elements.customerJourneysResultsBlock = document.getElementById('customer-journeys-results-block');
    elements.customerJourneysTbody = document.getElementById('customer-journeys-tbody');
    elements.customerJourneysResultsTitle = document.getElementById('customer-journeys-results-title');
    elements.customerDesResultsBlock = document.getElementById('customer-des-results-block');
    elements.desResultsContainer = document.getElementById('des-results-container');
    elements.downloadCustomerSearchCsvBtn = document.getElementById('downloadCustomerSearchCsvBtn');
    elements.downloadCustomerJourneysCsvBtn = document.getElementById('downloadCustomerJourneysCsvBtn');

    // --- 8c-bis. Audiencia WhatsApp (dentro de la pestaña Clientes) ---
    elements.waToggleBtn = document.getElementById('waToggleBtn');
    elements.waResultsBlock = document.getElementById('wa-results-block');
    elements.waResultsTbody = document.getElementById('wa-results-tbody');
    elements.waResultsTitle = document.getElementById('wa-results-title');
    elements.waRegisterBlock = document.getElementById('wa-register-block');
    elements.waNewSubKey = document.getElementById('waNewSubKey');
    elements.waNewMobile = document.getElementById('waNewMobile');
    elements.waNewLocale = document.getElementById('waNewLocale');
    elements.waNewLocaleList = document.getElementById('wa-locale-list');
    elements.waNewChannel = document.getElementById('waNewChannel');
    elements.waRegisterBtn = document.getElementById('waRegisterBtn');
    elements.downloadWaResultsCsvBtn = document.getElementById('downloadWaResultsCsvBtn');

    // --- 8d. Pestaña: Texto en Queries ---
    elements.querySearchText = document.getElementById('querySearchText');
    elements.searchQueriesByTextBtn = document.getElementById('searchQueriesByTextBtn');
    elements.querySearchResultsTable = document.getElementById('query-search-results-table');
    elements.querySearchResultsTbody = document.querySelector('#query-search-results-tbody');
    elements.querySearchResultsTitle = document.getElementById('query-search-results-title');
    elements.showQueryTextBtn = document.getElementById('showQueryTextBtn');
    elements.downloadQuerySearchCsvBtn = document.getElementById('downloadQuerySearchCsvBtn');

    // --- 8e. Pestaña: Texto en Scripts ---
    elements.scriptSearchText = document.getElementById('scriptSearchText');
    elements.searchScriptsByTextBtn = document.getElementById('searchScriptsByTextBtn');
    elements.scriptSearchResultsTbody = document.getElementById('script-search-results-tbody');
    elements.scriptSearchResultsTitle = document.getElementById('script-search-results-title');
    elements.scriptSearchResultsTable = document.getElementById('script-search-results-table');
    elements.downloadScriptSearchCsvBtn = document.getElementById('downloadScriptSearchCsvBtn');

    // --- 8f. Pestaña: Contenidos ---
    elements.contentSearchProperty = document.getElementById('contentSearchProperty');
    elements.contentSearchValue = document.getElementById('contentSearchValue');
    elements.contentSharedToggle = document.getElementById('contentSharedToggle');
    elements.searchContentBtn = document.getElementById('searchContentBtn');
    elements.contentSearchResultsTbody = document.getElementById('content-search-results-tbody');
    elements.contentSearchResultsTitle = document.getElementById('content-search-results-title');
    elements.contentDetailBtn = document.getElementById('contentDetailBtn');
    elements.downloadContentSearchCsvBtn = document.getElementById('downloadContentSearchCsvBtn');
    elements.contentDetailBlock = document.getElementById('content-detail-block');
    elements.contentDetailTitle = document.getElementById('content-detail-title');
    elements.contentTreeWrapper = document.getElementById('content-tree-wrapper');
    elements.contentComponentsWrapper = document.getElementById('content-components-wrapper');
    elements.contentDesWrapper = document.getElementById('content-des-wrapper');
    elements.finderCodeDrawer = document.getElementById('finder-code-drawer');
    elements.finderCodeBackdrop = document.getElementById('finder-code-backdrop');
    elements.finderCodeCloseBtn = document.getElementById('finder-code-close-btn');
    elements.finderCodeTitle = document.getElementById('finder-code-title');
    elements.finderCodeContent = document.getElementById('finder-code-content');
    elements.finderCodeDownloadBtn = document.getElementById('finder-code-download-btn');

    // --- 8g. Pestaña: Actividades ---
    elements.activityTypeSelect = document.getElementById('activityTypeSelect');
    elements.activitySearchValue = document.getElementById('activitySearchValue');
    elements.searchActivityBtn = document.getElementById('searchActivityBtn');
    elements.activityInfoBlock = document.getElementById('activity-info-block');
    elements.infoActivityName = document.getElementById('info-activity-name');
    elements.infoActivityType = document.getElementById('info-activity-type');
    elements.infoActivityKey = document.getElementById('info-activity-key');
    elements.activityResultsBlock = document.getElementById('activity-results-block');
    elements.activityUsageTbody = document.getElementById('activity-usage-tbody');
    elements.activityUsageResultsTitle = document.getElementById('activities-usage-results-title');
    elements.activityListTbody = document.getElementById('activity-list-tbody');
    elements.activitiesSearchResultsTitle = document.getElementById('activities-search-results-title');
    elements.deleteActivityBtn = document.getElementById('deleteActivityBtn');
    elements.downloadActivityListCsvBtn = document.getElementById('downloadActivityListCsvBtn');
    elements.downloadActivityUsageCsvBtn = document.getElementById('downloadActivityUsageCsvBtn');

    // --- 9. Sección: Validador de Email ---
    elements.emailToValidateInput = document.getElementById('emailToValidate');
    elements.validateEmailBtn = document.getElementById('validateEmailBtn');
    elements.emailValidationResults = document.getElementById('email-validation-results');

    // --- 10. Calendario (drawer dentro de Automatismos) ---
    elements.calendarBtn = document.getElementById('calendarBtn');
    elements.calendarDrawer = document.getElementById('calendar-drawer');
    elements.calendarBackdrop = document.getElementById('calendar-backdrop');
    elements.calendarCloseBtn = document.getElementById('calendar-close-btn');
    elements.calendarDrawerCount = document.getElementById('calendarDrawerCount');
    elements.calendarGrid = document.getElementById('calendar-grid');
    elements.calendarYearSelect = document.getElementById('calendarYearSelect');
    elements.automationList = document.getElementById('automation-list');
    elements.automationListHeader = document.getElementById('automation-list-header');

    // --- 11. Sección: Gestión de Automatismos ---
    elements.automationsTbody = document.getElementById('automations-tbody');
    elements.automationNameFilter = document.getElementById('automationNameFilter');
    elements.automationStatusFilter = document.getElementById('automationStatusFilter');
    elements.refreshAutomationsTableBtn = document.getElementById('refreshAutomationsTableBtn');
    elements.actionsAutomationBtn = document.getElementById('actionsAutomationBtn');
    elements.automationJourneyFilter = document.getElementById('automationJourneyFilter');
    elements.automationNotifFilter = document.getElementById('automationNotifFilter');
    elements.automationDateField = document.getElementById('automationDateField');
    elements.automationDateFrom = document.getElementById('automationDateFrom');
    elements.automationDateTo = document.getElementById('automationDateTo');
    elements.cloneAutomationBtn = document.getElementById('cloneAutomationBtn');
    elements.automationCountSpan = document.getElementById('automationCount');
    elements.downloadAutomationsCsvBtn = document.getElementById('downloadAutomationsCsvBtn');
    elements.paginationAutomations = document.getElementById('pagination-automations'); 
    elements.prevPageBtnAutomations = document.getElementById('prevPageBtnAutomations');
    elements.nextPageBtnAutomations = document.getElementById('nextPageBtnAutomations');
    elements.pageInputAutomations = document.getElementById('pageInputAutomations');
    elements.totalPagesAutomations = document.getElementById('totalPagesAutomations');
    elements.getNotificationsBtn = document.getElementById('getNotificationsBtn');
    elements.analyzeAutomationBtn = document.getElementById('analyzeAutomationBtn');

    // --- 11b. MODAL: ACCIONES SOBRE AUTOMATISMOS ---
    elements.automationActionsModal = document.getElementById('automation-actions-modal');
    elements.automationActionsMessage = document.getElementById('automation-actions-message');
    elements.automationActionsActivateBtn = document.getElementById('automation-actions-activate-btn');
    elements.automationActionsRunBtn = document.getElementById('automation-actions-run-btn');
    elements.automationActionsStopBtn = document.getElementById('automation-actions-stop-btn');
    elements.automationActionsCancelBtn = document.getElementById('automation-actions-cancel-btn');

    // --- 11c. MODAL: NOTIFICACIONES DE AUTOMATISMOS ---
    elements.automationNotifModal = document.getElementById('automation-notif-modal');
    elements.automationNotifStepChoose = document.getElementById('automation-notif-step-choose');
    elements.automationNotifStepUpdate = document.getElementById('automation-notif-step-update');
    elements.automationNotifMessage = document.getElementById('automation-notif-message');
    elements.automationNotifUpdateMessage = document.getElementById('automation-notif-update-message');
    elements.automationNotifLoadBtn = document.getElementById('automation-notif-load-btn');
    elements.automationNotifUpdateBtn = document.getElementById('automation-notif-update-btn');
    elements.automationNotifCancelBtn = document.getElementById('automation-notif-cancel-btn');
    elements.automationNotifErrorChk = document.getElementById('automation-notif-error-chk');
    elements.automationNotifErrorInput = document.getElementById('automation-notif-error-input');
    elements.automationNotifCompleteChk = document.getElementById('automation-notif-complete-chk');
    elements.automationNotifCompleteInput = document.getElementById('automation-notif-complete-input');
    elements.automationNotifBackBtn = document.getElementById('automation-notif-back-btn');
    elements.automationNotifApplyBtn = document.getElementById('automation-notif-apply-btn');

    // --- 12. Sección: Gestión de Journeys ---
    elements.gestionJourneysSection = document.getElementById('gestion-journeys-section');
    elements.journeysTbody = document.getElementById('journeys-tbody');
    elements.journeyNameFilter = document.getElementById('journeyNameFilter');
    elements.journeyTypeFilter = document.getElementById('journeyTypeFilter');
    elements.journeySubtypeFilter = document.getElementById('journeySubtypeFilter');
    elements.journeyStatusFilter = document.getElementById('journeyStatusFilter');
    elements.journeyDEFilter = document.getElementById('journeyDEFilter');
    elements.journeyFieldsFilter = document.getElementById('journeyFieldsFilter');
    elements.refreshJourneysTableBtn = document.getElementById('refreshJourneysTableBtn');
    elements.getCommunicationsBtn = document.getElementById('getCommunicationsBtn');
    elements.copyJourneyBtn = document.getElementById('copyJourneyBtn');
    elements.stopJourneyBtn = document.getElementById('stopJourneyBtn');
    elements.deleteJourneyBtn = document.getElementById('deleteJourneyBtn');
    elements.journeyCountSpan = document.getElementById('journeyCount');
    elements.downloadJourneysCsvBtn = document.getElementById('downloadJourneysCsvBtn');
    elements.prevPageBtnJourneys = document.getElementById('prevPageBtnJourneys');
    elements.nextPageBtnJourneys = document.getElementById('nextPageBtnJourneys');
    elements.pageInputJourneys = document.getElementById('pageInputJourneys');
    elements.totalPagesJourneys = document.getElementById('totalPagesJourneys');
    elements.analyzeJourneyBtn = document.getElementById('analyzeJourneyBtn');
    elements.scanDeUsageBtn = document.getElementById('scanDeUsageBtn');
    elements.journeyCommModal = document.getElementById('journey-comm-modal');
    elements.journeyCommMessage = document.getElementById('journey-comm-message');
    elements.journeyCommSelectedBtn = document.getElementById('journey-comm-selected-btn');
    elements.journeyCommAllBtn = document.getElementById('journey-comm-all-btn');
    elements.journeyCommCancelBtn = document.getElementById('journey-comm-cancel-btn');
    elements.actionsJourneyBtn = document.getElementById('actionsJourneyBtn');
    elements.getJourneyErrorsBtn = document.getElementById('getJourneyErrorsBtn');
    elements.journeyCommsFilter = document.getElementById('journeyCommsFilter');
    elements.journeyDateField = document.getElementById('journeyDateField');
    elements.journeyDateFrom = document.getElementById('journeyDateFrom');
    elements.journeyDateTo = document.getElementById('journeyDateTo');
    elements.journeysCacheDate = document.getElementById('journeys-cache-date');
    // Drawer de comunicaciones de journey
    elements.journeyCommsDrawer = document.getElementById('journey-comms-drawer');
    elements.journeyCommsBackdrop = document.getElementById('journey-comms-backdrop');
    elements.journeyCommsCloseBtn = document.getElementById('journey-comms-close-btn');
    elements.journeyCommsTitle = document.getElementById('journey-comms-title');
    elements.journeyCommsBody = document.getElementById('journey-comms-body');

    // --- 13. Sección: Clonador de Queries ---
    elements.queriesClonerStep1 = document.getElementById('queries-cloner-step1');
    elements.queriesClonerStep2 = document.getElementById('queries-cloner-step2');
    elements.querySourceFolderNameInput = document.getElementById('querySourceFolderName');
    elements.queryTargetFolderNameInput = document.getElementById('queryTargetFolderName');
    elements.deTargetFolderNameInput = document.getElementById('deTargetFolderName');
    elements.queryClonerSearchFoldersBtn = document.getElementById('queryClonerSearchFoldersBtn');
    elements.queryClonerContinueBtn = document.getElementById('queryClonerContinueBtn');
    elements.queryClonerBackBtn = document.getElementById('queryClonerBackBtn');
    elements.queryClonerCloneBtn = document.getElementById('queryClonerCloneBtn');
    elements.queryClonerFolderResultsBlock = document.getElementById('query-cloner-folder-results');
    elements.querySourceFoldersTbody = document.getElementById('query-source-folders-tbody');
    elements.queryTargetFoldersTbody = document.getElementById('query-target-folders-tbody');
    elements.deTargetFoldersTbody = document.getElementById('de-target-folders-tbody');
    elements.querySelectionTbody = document.getElementById('query-selection-tbody');
    elements.selectAllQueriesCheckbox = document.getElementById('selectAllQueriesCheckbox');

    // --- 14. Sección: Gestión de Cloud Pages ---
    elements.cloudPagesTbody = document.getElementById('cloudpages-tbody');
    elements.cloudPageIdFilter = document.getElementById('cloudPageIdFilter');
    elements.cloudPageNameFilter = document.getElementById('cloudPageNameFilter');
    elements.cloudPageContentFilter = document.getElementById('cloudPageContentFilter');
    elements.cloudPageLocationFilter = document.getElementById('cloudPageLocationFilter');
    elements.cloudPageTypeFilter = document.getElementById('cloudPageTypeFilter');
    elements.refreshCloudPagesTableBtn = document.getElementById('refreshCloudPagesTableBtn');
    elements.getCloudPageIdsBtn = document.getElementById('getCloudPageIdsBtn');
    elements.downloadCloudPagesCsvBtn = document.getElementById('downloadCloudPagesCsvBtn');
    elements.prevPageBtnCloudPages = document.getElementById('prevPageBtnCloudPages');
    elements.nextPageBtnCloudPages = document.getElementById('nextPageBtnCloudPages');
    elements.pageInputCloudPages = document.getElementById('pageInputCloudPages');
    elements.totalPagesCloudPages = document.getElementById('totalPagesCloudPages');
    elements.cloudPageCountSpan = document.getElementById('cloudpage-count');
    elements.cloudPagePublishedFilter = document.getElementById('cloudPagePublishedFilter');
    elements.cloudPageUrlFilter = document.getElementById('cloudPageUrlFilter');
    elements.cloudPageDateField = document.getElementById('cloudPageDateField');
    elements.cloudPageDateFrom = document.getElementById('cloudPageDateFrom');
    elements.cloudPageDateTo = document.getElementById('cloudPageDateTo');

    // --- 15. Sección: Clonador de Automatismos ---
    elements.automationClonerSection = document.getElementById('automation-cloner-section');
    elements.automationClonerBackBtn = document.getElementById('automationClonerBackBtn');
    elements.automationClonerContinueBtn = document.getElementById('automationClonerContinueBtn');
    elements.automationClonerSourceName = document.getElementById('automationClonerSourceName');
    elements.automationClonerDestName = document.getElementById('automationClonerDestName');
    elements.automationClonerStepsContainer = document.getElementById('automationClonerStepsContainer');
    elements.automationClonerDestFolder = document.getElementById('automationClonerDestFolder');
    elements.changeAutomationFolderBtn = document.getElementById('changeAutomationFolderBtn');
    elements.defaultQueryFolder = document.getElementById('defaultQueryFolder');
    elements.changeDefaultQueryFolderBtn = document.getElementById('changeDefaultQueryFolderBtn');
    elements.defaultDEFolder = document.getElementById('defaultDEFolder');
    elements.changeDefaultDEFolderBtn = document.getElementById('changeDefaultDEFolderBtn');

    // --- 16. Sección: Creador de Carpetas ---
    elements.carpetasSection = document.getElementById('carpetas-section');
    elements.folderContentTypeSelect = document.getElementById('folderContentTypeSelect');
    elements.parentFolderNameInput = document.getElementById('parentFolderNameInput');
    elements.searchParentFolderBtn = document.getElementById('searchParentFolderBtn');
    elements.parentFolderResultsBlock = document.getElementById('parent-folder-results-block');
    elements.parentFolderResultsTbody = document.getElementById('parent-folder-results-tbody');
    elements.folderStructureBlock = document.getElementById('folder-structure-block');
    elements.folderStructureInput = document.getElementById('folderStructureInput');
    elements.createFoldersBtn = document.getElementById('createFoldersBtn');

    // --- 17. MODAL DE SELECCIÓN DE CARPETAS ---
    elements.folderSelectorModal = document.getElementById('folder-selector-modal');
    elements.folderSelectorTitle = document.getElementById('folder-selector-title');
    elements.folderSearchInput = document.getElementById('folderSearchInput');
    elements.folderSearchBtn = document.getElementById('folderSearchBtn');
    elements.folderSelectorResultsContainer = document.getElementById('folder-selector-results-container');
    elements.folderSelectorTable = document.getElementById('folder-selector-table');
    elements.folderSelectorTbody = document.getElementById('folder-selector-tbody');
    elements.folderSelectorCancelBtn = document.getElementById('folder-selector-cancel-btn');
    elements.folderSelectorOkBtn = document.getElementById('folder-selector-ok-btn');

    // --- AÑADIDO: 18. MODAL DE SELECCIÓN DE AUTOMATISMO Y DE ---
    elements.automationDeSelectorModal = document.getElementById('automation-de-selector-modal');
    // Step 1
    elements.automationSelectionStep = document.getElementById('automation-selection-step');
    elements.automationSearchInput = document.getElementById('automationSearchInput');
    elements.automationSearchBtn = document.getElementById('automationSearchBtn');
    elements.automationSelectorResultsContainer = document.getElementById('automation-selector-results-container');
    // Step 2
    elements.deSelectionStep = document.getElementById('de-selection-step');
    elements.deSelectorResultsContainer = document.getElementById('de-selector-results-container');
    // Actions
    elements.automationDeSelectorCancelBtn = document.getElementById('automation-de-selector-cancel-btn');
    elements.automationDeSelectorContinueBtn = document.getElementById('automation-de-selector-continue-btn');
    elements.automationDeSelectorCloneBtn = document.getElementById('automation-de-selector-clone-btn');

    // --- 19. MODAL CLONADOR DE JOURNEYS ---
    elements.journeyClonerModal = document.getElementById('journey-cloner-modal');
    elements.journeyClonerTitle = document.getElementById('journey-cloner-title');
    // Pasos
    elements.journeyClonerConfirmReuseDE = document.getElementById('journey-cloner-confirm-reuse-de');
    elements.journeyClonerSearchDE = document.getElementById('journey-cloner-search-de');
    elements.journeyClonerConfigureNewDE = document.getElementById('journey-cloner-configure-new-de');
    elements.journeyClonerFinalConfig = document.getElementById('journey-cloner-final-config');
    // Botones de pasos
    elements.journeyClonerReuseDEBtn = document.getElementById('journey-cloner-reuse-de-btn');
    elements.journeyClonerCloneNewDEBtn = document.getElementById('journey-cloner-clone-new-de-btn');
    // Controles
    elements.journeyClonerDESearchInput = document.getElementById('journeyClonerDESearchInput');
    elements.journeyClonerDESearchBtn = document.getElementById('journeyClonerDESearchBtn');
    elements.journeyClonerDEResultsContainer = document.getElementById('journey-cloner-de-results-container');
    elements.journeyClonerNewDEName = document.getElementById('journeyClonerNewDEName');
    elements.journeyClonerNewDEFolder = document.getElementById('journeyClonerNewDEFolder');
    elements.journeyClonerSelectDEFolderBtn = document.getElementById('journeyClonerSelectDEFolderBtn');
    elements.journeyClonerFinalStepTitle = document.getElementById('journey-cloner-final-step-title');
    elements.journeyClonerNewJourneyName = document.getElementById('journeyClonerNewJourneyName');
    elements.journeyClonerNewJourneyFolder = document.getElementById('journeyClonerNewJourneyFolder');
    elements.journeyClonerSelectJourneyFolderBtn = document.getElementById('journeyClonerSelectJourneyFolderBtn');
    // Acciones
    elements.journeyClonerCancelBtn = document.getElementById('journey-cloner-cancel-btn');
    elements.journeyClonerContinueBtn = document.getElementById('journey-cloner-continue-btn');
    elements.journeyClonerCloneBtn = document.getElementById('journey-cloner-clone-btn');

    // --- 20. MODAL DE IDS DE CLOUD PAGES ---
    elements.cloudPageIdsModal = document.getElementById('cloudpage-ids-modal-overlay');
    elements.cloudPageInternalApiLink = document.getElementById('cloudpage-internal-api-link');
    //elements.codeResourceInternalApiLink = document.getElementById('code-resource-internal-api-link');
    elements.cloudPageIdsPasteArea = document.getElementById('cloudpage-ids-paste-area');
    elements.cloudPageIdsCancelBtn = document.getElementById('cloudpage-ids-cancel-btn');
    elements.cloudPageIdsImportBtn = document.getElementById('cloudpage-ids-import-btn');
    elements.cloudPagesMapBtn = document.getElementById('cloudPagesMapBtn');
    elements.cloudPagesMapModal = document.getElementById('cloudpages-map-modal');
    elements.cloudPagesMapCloseBtn = document.getElementById('cloudpages-map-close-btn');
    elements.cloudPagesMapSummary = document.getElementById('cloudpages-map-summary');
    elements.cloudPagesMapBody = document.getElementById('cloudpages-map-body');
    // --- Cloud Page Detail Drawer ---
    elements.cpDetailDrawer = document.getElementById('cp-detail-drawer');
    elements.cpDetailBackdrop = document.getElementById('cp-detail-backdrop');
    elements.cpDetailCloseBtn = document.getElementById('cp-detail-close-btn');
    elements.cpDetailTitle = document.getElementById('cp-detail-title');
    elements.cpDetailDeps = document.getElementById('cp-detail-deps');
    elements.cpDetailCode = document.getElementById('cp-detail-code');
    elements.cpDetailDownloadBtn = document.getElementById('cp-detail-download-btn');


    // --- 22. GESTOR DE CONTENIDOS ---
    elements.refreshContentBtn = document.getElementById('refreshContentBtn');
    elements.exportContentCsvBtn = document.getElementById('exportContentCsvBtn');
    elements.deleteContentBtn = document.getElementById('deleteContentBtn');
    elements.contentManagerFilter = document.getElementById('contentManagerFilter');
    elements.contentUsageFilter = document.getElementById('contentUsageFilter');
    elements.contentJourneyFilter = document.getElementById('contentJourneyFilter');
    elements.contentMissingTemplateFilter = document.getElementById('contentMissingTemplateFilter');
    elements.contentDateField = document.getElementById('contentDateField');
    elements.contentDateFrom = document.getElementById('contentDateFrom');
    elements.contentDateTo = document.getElementById('contentDateTo');
    elements.contentManagerTabButtons = document.getElementById('content-manager-tab-buttons');
    elements.contentManagerTabContent = document.getElementById('content-manager-tab-content');
    elements.contentTotalCount = document.getElementById('content-total-count');
    // Drawer de detalle
    elements.contentDetailDrawer = document.getElementById('content-detail-drawer');
    elements.contentDetailBackdrop = document.getElementById('content-detail-backdrop');
    elements.contentDetailCloseBtn = document.getElementById('content-detail-close-btn');
    elements.contentDetailTitle = document.getElementById('content-detail-title');
    elements.contentDetailCode = document.getElementById('content-detail-code');
    elements.contentDetailDownloadBtn = document.getElementById('content-detail-download-btn');

    // --- 23. MODAL PARADA DE JOURNEYS ---
    elements.journeyStopModal = document.getElementById('journey-stop-modal');
    elements.journeyStopMessage = document.getElementById('journey-stop-message');
    elements.journeyStopAllBtn = document.getElementById('journey-stop-all-btn');
    elements.journeyStopCurrentBtn = document.getElementById('journey-stop-current-btn');
    elements.journeyStopCancelBtn = document.getElementById('journey-stop-cancel-btn');

    // --- 24. ANALIZADOR DE AUTOMATISMOS ---
    elements.automationAnalyzerSection = document.getElementById('automation-analyzer-section');
    elements.automationAnalyzerBackBtn = document.getElementById('automationAnalyzerBackBtn');
    elements.analyzerAutomationNameTitle = document.getElementById('analyzerAutomationNameTitle');
    elements.automationAnalyzerStepsContainer = document.getElementById('automationAnalyzerStepsContainer');
    elements.downloadAutomationPdfBtn = document.getElementById('downloadAutomationPdfBtn');
    elements.downloadAutomationWordBtn = document.getElementById('downloadAutomationWordBtn');

    // --- 25. ANALIZADOR DE JOURNEYS ---
    elements.journeyAnalyzerSection = document.getElementById('journey-analyzer-section');
    elements.journeyAnalyzerBackBtn = document.getElementById('journeyAnalyzerBackBtn'); 
    elements.analyzerJourneyNameTitle = document.getElementById('analyzerJourneyNameTitle');
    elements.journeyAnalyzerHeaderWrapper = document.getElementById('journeyAnalyzerHeaderWrapper');
    elements.journeyAnalyzerGlobalWrapper = document.getElementById('journeyAnalyzerGlobalWrapper');
    elements.journeyAnalyzerFlowWrapper = document.getElementById('journeyAnalyzerFlowWrapper');
    elements.journeyAnalyzerActivitiesContainer = document.getElementById('journeyAnalyzerActivitiesContainer');
    elements.downloadJourneyPdfBtn = document.getElementById('downloadJourneyPdfBtn');
    elements.expandAllAnalyzerBtn = document.getElementById('expandAllAnalyzerBtn');
    elements.collapseAllAnalyzerBtn = document.getElementById('collapseAllAnalyzerBtn');
    elements.downloadJourneyWordBtn = document.getElementById('downloadJourneyWordBtn');
    elements.analyzerActivityTypeFilterTrigger = document.getElementById('analyzerActivityTypeFilterTrigger');
    elements.analyzerActivityTypeFilterLabel = document.getElementById('analyzerActivityTypeFilterLabel');
    elements.analyzerActivityTypeFilterMenu = document.getElementById('analyzerActivityTypeFilterMenu');
    elements.analyzerActivityTypeCheckboxList = document.getElementById('analyzerActivityTypeCheckboxList');
    elements.analyzerFocusBar = document.getElementById('analyzerFocusBar');
    elements.analyzerFocusLabel = document.getElementById('analyzerFocusLabel');
    elements.analyzerShowAllActivitiesBtn = document.getElementById('analyzerShowAllActivitiesBtn');
    elements.jaCanvasViewport = document.getElementById('jaCanvasViewport');
    elements.jaCanvasZoomInBtn = document.getElementById('jaCanvasZoomInBtn');
    elements.jaCanvasZoomOutBtn = document.getElementById('jaCanvasZoomOutBtn');
    elements.jaCanvasZoomLabel = document.getElementById('jaCanvasZoomLabel');
    elements.jaCanvasFitBtn = document.getElementById('jaCanvasFitBtn');
    elements.jaCanvasDownloadBtn = document.getElementById('jaCanvasDownloadBtn');

    // --- 26. USUARIOS Y PERMISOS ---
    elements.usersTbody = document.getElementById('users-tbody');
    elements.userSearchInput = document.getElementById('userSearchInput');
    elements.refreshUsersBtn = document.getElementById('refreshUsersBtn');
    elements.downloadUsersCsvBtn = document.getElementById('downloadUsersCsvBtn');
    elements.prepareCapturBtn = document.getElementById('prepareCapturBtn');
    elements.tabPermsDetailBtn = document.getElementById('tab-perms-detail-btn');
    elements.btnToggleDiffs = document.getElementById('btn-toggle-diffs');
    elements.btnExpandPerms = document.getElementById('btn-expand-perms');
    elements.usersPermSearchWrap = document.getElementById('users-perm-search-wrap');
    elements.usersPermSearch = document.getElementById('users-perm-search');
    elements.userActivityBtn = document.getElementById('userActivityBtn');

    // --- 26b. ACTIVIDAD DE USUARIO ---
    elements.userActivityRange = document.getElementById('userActivityRange');
    elements.userActivityRefreshBtn = document.getElementById('userActivityRefreshBtn');
    elements.userActivityDownloadBtn = document.getElementById('userActivityDownloadBtn');
    elements.uaTabButtons = document.querySelectorAll('#actividad-usuario-section .tab-button');
    elements.userActivityTitle = document.getElementById('userActivityTitle');
    elements.uaDeCapture = document.getElementById('uaDeCapture');
    elements.uaDeCbLink = document.getElementById('uaDeCbLink');
    elements.uaDeScriptPre = document.getElementById('uaDeScriptPre');
    elements.uaDeCopyScriptBtn = document.getElementById('uaDeCopyScriptBtn');
    elements.uaDeJsonInput = document.getElementById('uaDeJsonInput');
    elements.uaTabs = {
        contents: {
            tbody: document.getElementById('uaTbodyContents'),
            notice: document.getElementById('uaNoticeContents'),
            count: document.getElementById('uaCountContents')
        },
        packages: {
            tbody: document.getElementById('uaTbodyPackages'),
            notice: document.getElementById('uaNoticePackages'),
            count: document.getElementById('uaCountPackages')
        },
        automations: {
            tbody: document.getElementById('uaTbodyAutomations'),
            notice: document.getElementById('uaNoticeAutomations'),
            count: document.getElementById('uaCountAutomations')
        },
        activities: {
            tbody: document.getElementById('uaTbodyActivities'),
            notice: document.getElementById('uaNoticeActivities'),
            count: document.getElementById('uaCountActivities')
        },
        dataExtensions: {
            tbody: document.getElementById('uaTbodyDes'),
            notice: document.getElementById('uaNoticeDes'),
            count: document.getElementById('uaCountDes')
        },
        journeys: {
            detailBtn: document.getElementById('uaJourneysDetailBtn'),
            tbody: document.getElementById('uaTbodyJourneys'),
            notice: document.getElementById('uaNoticeJourneys'),
            count: document.getElementById('uaCountJourneys')
        }
    };

    // --- 27. GENERADOR ERD ---
    elements.erdSection = document.getElementById('erd-generator-section');
    elements.erdSelectionZone = document.getElementById('erd-selection-zone');
    elements.erdGroupSearch = document.getElementById('erd-group-search');
    elements.erdGroupList = document.getElementById('erd-group-list');
    elements.erdRefreshGroupsBtn = document.getElementById('erd-refresh-groups-btn');
    elements.erdHideSystem = document.getElementById('erd-hide-system');

    elements.erdChkHideContacts = document.getElementById('erd-chk-hide-contacts');
    elements.erdGenerateBtn = document.getElementById('erd-generate-btn');
    elements.erdResetBtn = document.getElementById('erd-reset-btn');

    elements.erdCanvasZone = document.getElementById('erd-canvas-zone');
    elements.erdWrap = document.getElementById('erd-wrap');
    elements.erdCanvas = document.getElementById('erd-canvas');
    elements.erdSvgLines = document.getElementById('erd-svg-lines');

    elements.erdTooltip = document.getElementById('erd-tooltip');
    elements.erdTtTtl = document.getElementById('erd-tt-ttl');
    elements.erdTtTyp = document.getElementById('erd-tt-typ');
    elements.erdTtRel = document.getElementById('erd-tt-rel');

    elements.erdDownloadCsvBtn = document.getElementById('erd-download-csv-btn');
    elements.erdDownloadImgBtn = document.getElementById('erd-download-img-btn');

    // --- 28. SEND MANAGEMENT ---
    elements.sendManagementSection = document.getElementById('sendManagement-section');
    elements.sendClassificationsTbody = document.getElementById('send-classifications-tbody');
    elements.senderProfilesTbody = document.getElementById('sender-profiles-tbody');
    elements.refreshSendManagementBtn = document.getElementById('refreshSendManagementBtn');
    elements.downloadSendManagementCsvBtn = document.getElementById('downloadSendManagementCsvBtn');

    // --- 29. AUDIT MANAGER ---
    elements.downloadAuditPdfBtn = document.getElementById('downloadAuditPdfBtn');
    elements.downloadAuditDetailsBtn = document.getElementById('downloadAuditDetailsBtn');

    // --- 30. VISTA: ERRORES DE JOURNEYS ---
    elements.journeyErrorsSection = document.getElementById('journey-errors-section');
    elements.journeyErrorsBackBtn = document.getElementById('journeyErrorsBackBtn');
    elements.refreshJourneyErrorsBtn = document.getElementById('refreshJourneyErrorsBtn');
    elements.downloadJourneyErrorsCsvBtn = document.getElementById('downloadJourneyErrorsCsvBtn');
    elements.journeyErrorsStartDate = document.getElementById('journeyErrorsStartDate');
    elements.journeyErrorsEndDate = document.getElementById('journeyErrorsEndDate');
    elements.journeyErrorsJourneyFilter = document.getElementById('journeyErrorsJourneyFilter');
    elements.journeyErrorsStatusFilter = document.getElementById('journeyErrorsStatusFilter');
    elements.journeyErrorsActivityFilter = document.getElementById('journeyErrorsActivityFilter');
    elements.journeyErrorsTypeFilter = document.getElementById('journeyErrorsTypeFilter');
    elements.journeyErrorsTbody = document.getElementById('journeyErrorsTbody');
    elements.pageInputJourneyErrors = document.getElementById('pageInputJourneyErrors');
    elements.totalPagesJourneyErrors = document.getElementById('totalPagesJourneyErrors');
    elements.prevPageBtnJourneyErrors = document.getElementById('prevPageBtnJourneyErrors');
    elements.nextPageBtnJourneyErrors = document.getElementById('nextPageBtnJourneyErrors');
    elements.journeyErrorsCountSpan = document.getElementById('journeyErrorsCountSpan');

    // --- 31. MODAL: ACCIONES SOBRE JOURNEYS (Parar/Pausar/Reanudar/Borrar) ---
    elements.journeyActionsModal = document.getElementById('journey-actions-modal');
    elements.journeyActionsMessage = document.getElementById('journey-actions-message');
    elements.journeyActionsPauseBtn = document.getElementById('journey-actions-pause-btn');
    elements.journeyActionsResumeBtn = document.getElementById('journey-actions-resume-btn');
    elements.journeyActionsStopBtn = document.getElementById('journey-actions-stop-btn');
    elements.journeyActionsDeleteBtn = document.getElementById('journey-actions-delete-btn');
    elements.journeyActionsCancelBtn = document.getElementById('journey-actions-cancel-btn');

    // --- 32. MODAL: CONFIGURACIÓN DE PAUSA ---
    elements.journeyPauseModal = document.getElementById('journey-pause-modal');
    elements.journeyPauseCountText = document.getElementById('journey-pause-count-text');
    elements.journeyPauseDays = document.getElementById('journey-pause-days');
    elements.journeyPauseGuardrail = document.getElementById('journey-pause-guardrail');
    elements.journeyPauseExtend = document.getElementById('journey-pause-extend');
    elements.journeyPauseProcess = document.getElementById('journey-pause-process');
    elements.journeyPauseRetain = document.getElementById('journey-pause-retain');
    elements.journeyPauseConfirmBtn = document.getElementById('journey-pause-confirm-btn');
    elements.journeyPauseCancelBtn = document.getElementById('journey-pause-cancel-btn');

    // --- 33. AUDITORÍA: SELECTOR DE PESTAÑAS A ESCANEAR ---
    elements.auditScopeModal = document.getElementById('audit-scope-modal');
    elements.auditScopeAll = document.getElementById('audit-scope-all');
    elements.auditScopeTabChecks = document.querySelectorAll('#audit-scope-modal .audit-scope-tab');
    elements.auditScopeStartBtn = document.getElementById('audit-scope-start-btn');
    elements.auditScopeCancelBtn = document.getElementById('audit-scope-cancel-btn');
    elements.auditScopeCpWarning = document.getElementById('audit-scope-cp-warning');
    elements.auditScopeContentInfo = document.getElementById('audit-scope-content-info');
}

export default elements;