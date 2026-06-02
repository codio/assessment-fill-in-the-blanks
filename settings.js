(function () {
  const collectSettings = () => {
    const errors = []
    const instructions = $('#instructions').val()
    const showValues = $('#show-possible-values').is(':checked')
    const distractors = !showValues ? '' : $('#distractors').val()
    const text = $('#text').val()

    !instructions && errors.push('Instructions field must be completed');
    !text && errors.push('Text field must be completed');
    if (!text.match(/<<</) || !text.match(/>>>/)) {
      errors.push('You have not provided Fill in the Blanks fields');
    }

    return {data: {instructions, showValues, distractors, text}, errors};
  }

  const exportSettings = () => {
    const data = collectSettings();
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.EXPORT_SETTINGS_RESPONSE, data);
  }

  const applySettings = (settings = {}) => {
    $('#instructions').val(settings.instructions || '');
    $('#distractors').val(settings.distractors || '');
    $('#text').val(settings.text || '');
    $('#show-possible-values').prop('checked', !!settings.showValues);
  }

  const processMessage = (jsonData) => {
    console.log('settings iframe processMessage', jsonData)
    try {
      const {method, data} = JSON.parse(jsonData);
      switch (method) {
        case window.codioAssessmentsHelper.METHODS.EXPORT_SETTINGS:
          exportSettings();
          break;
        case window.codioAssessmentsHelper.METHODS.GET_SETTINGS_RESPONSE:
          applySettings(data.settings);
          break;
      }
    } catch {}
  }

  const bindEvents = () => {
    const settingsEl = $('#settings-content')
    settingsEl.on('change', '#show-possible-values', function() {
      const container = $('.show-possible-values-distractors-container')
      this.checked ? container.removeClass('hide') : container.addClass('hide')
    })
  }

  const onLoad = async () => {
    window.codioAssessmentsHelper.registerMessageListener(processMessage)
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.GET_SETTINGS)
    bindEvents()
  }

  window.addEventListener('load', onLoad);
})()
