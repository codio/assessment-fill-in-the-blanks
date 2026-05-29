
import React, {useEffect, useEffectEvent, useState} from 'react'
import _ from 'lodash'
import {isCorrectAnswer} from "./components/result";

const getPossibleAnswers = (assessment) => {
  return _.filter(assessment.source.tokens.text, val => val === 0).length
}

const getInitialValues = (assessment, assessmentOptions, result, state) => {
  const {useSubmitButtons, isDisabled} = assessmentOptions
  const active = state?.active || []
  const answered = result?.state &&
    ![window.codioAssessmentsHelper.States.PROGRESS, window.codioAssessmentsHelper.States.RESET].includes(result.state)

  const draft = !_.isArray(active) ? _.values(active) : _.clone(active)

  if (!answered) {
    return draft
  }

  if (!isDisabled && !useSubmitButtons &&
    window.codioAssessmentsHelper.isCanAnswerAgain(assessment, result) && draft) {
    return draft
  }
  return result.current
}

const isAnswerFullyCorrect = (result, source) => {
  if (!result?.right || _.isEmpty(result.right)) {
    return false
  }
  if (source.points === 0) {
    const correctAnswersCount = result.current.filter(
      (_, index) => isCorrectAnswer(result.current[index], result.right[index])).length
    return result.right.length === correctAnswersCount
  }
  return result.state === window.codioAssessmentsHelper.States.PASS && source.points === result.points
}

const Assessment = () => {
  const [assessment, setAssessment] = useState(null);
  const [assessmentOptions, setAssessmentOptions] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [values, setValues] = useState(() => getInitialValues(props))
  const [possibleAnswers, setPossibleAnswers] = useState(null)

  useEffect(() => {
    const answers = getPossibleAnswers(assessment)
    setPossibleAnswers(answers)
  }, [assessment]);

  const applyState = (data) => {
    setCurrentData(data)
    if (assessmentOptions) {
      return
    }
    const {state, result, ...dataWithoutState} = data
    setAssessment(dataWithoutState.assessment)
    setAssessmentOptions(dataWithoutState.options)
    const values = getInitialValues(
      dataWithoutState.assessment,
      dataWithoutState.options,
      result,
      state
    )
    setValues(values)
  }

  const onMessage = useEffectEvent(jsonData => {
    try {
      const {method, data} = JSON.parse(jsonData)
      console.log('assessment iframe processMessage', jsonData, method, data)
      switch (method) {
        case window.codioAssessmentsHelper.METHODS.GET_STYLES_RESPONSE:
          window.codioAssessmentsHelper.addStyle(data.css)
          break
        case window.codioAssessmentsHelper.METHODS.GET_STATE_RESPONSE:
          setProcessing(false)
          applyState(data)
          break
        case window.codioAssessmentsHelper.METHODS.CALLBACK: {
          window.codioAssessmentsHelper.processCallback(data)
          break
        }
      }
    } catch {}
  })

  useEffect(() => {
    window.codioAssessmentsHelper.registerMessageListener(onMessage)
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.GET_STATE)
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.GET_STYLES)

    window.codioAssessmentsHelper.addBodyHeightListener()
  }, []);

  const onUnblockButton = () => {
    // todo
  }

  const onResetButton = () => {
    // todo
  }

  const onCheckButton = () => {
    // todo
  }

  const renderGuidance = (answered) => {
    const guidance = window.codioAssessmentsHelper.calculateGuidance(
      !assessmentOptions.eduStartedAssignment,
      assessmentOptions.showAsTeacher,
      answered,
      assessment.source,
      result ?
        {
          answerGuidance: result.guidance,
          answerPoints: result.points,
          attemptsCount: result.usedAttempts,
          passed: result.state === window.codioAssessmentsHelper.States.PASS,
          isCompletedAndReleased: window.codioAssessmentsHelper.calculateCompletedAndReleased(
            assessmentOptions.eduStartedAssignment
          )
        } : {}
    )
    if (!guidance) {
      return null
    }

    return (
      <div className="codio-assessment-guidance-container">
        <div
          className="codio-assessment-guidance-text"
          dangerouslySetInnerHTML={{__html: guidance}}
        />
      </div>
    )
  }

  if (!assessment) {
    return null
  }

  let name = null
  if (assessment.source.showName) {
    name = (
      <h3 className="codio-assessment-name">{assessment.source.name}</h3>
    )
  }

  const {source} = assessment
  const {result} = currentData || {}
  const {showAsTeacher, useSubmitButtons, showUnblock, owner} = assessmentOptions

  const answered = result?.state && result.state !== window.codioAssessmentsHelper.States.RESET
  const filledOut = possibleAnswers === _.compact(values).length
  const answerFullyCorrect = answered && isAnswerFullyCorrect(result, source)
  const usedAttempts = result?.usedAttempts
  const canAnswerAgain = !source.maxAttemptsCount || usedAttempts < source.maxAttemptsCount
  const isDisabled = assessmentOptions.isDisabled || processing || !filledOut ||
    answered && (!canAnswerAgain || answerFullyCorrect)
  const showModify = showUnblock && !answered
  const teacherInStudentsProject = showAsTeacher && !owner

  let unBlockBtn = null
  if (!teacherInStudentsProject && showModify) {
    unBlockBtn = (
      <button
        className='unblock-button codio-assessment-button'
        onClick={onUnblockButton}
      >Modify answer</button>
    )
  }
  let resetBtn = null
  if (!showModify && answered && owner && !processing && (!canAnswerAgain || answerFullyCorrect)) {
    resetBtn = (
      <button
        className='reset-button codio-assessment-button'
        onClick={onResetButton}
      >Reset</button>
    )
  }

  let checkBtn = null
  if (!showModify && useSubmitButtons) {
    const caption = window.codioAssessmentsHelper.getButtonCaption(
      assessmentOptions,
      assessment.source.maxAttemptsCount,
      result?.usedAttempts || 0
    )

    checkBtn = (
      <button
        className='check-button codio-assessment-button'
        onClick={onCheckButton}
        disabled={isDisabled}
      >
        {caption}
      </button>
    )
  }

  return (
    <div className="codio-assessment codio-assessment-fill-in-the-blanks">
      {name}
      <div className="codio-assessment-content">
        <div className='codio-assessment-instructions'>
          <div className='instructions-text'>{assessment.source.settings.instructions}</div>
        </div>
      </div>
      <div className="codio-assessment-guidance-block">
        {renderGuidance(answered)}
      </div>
      <div className="codio-assessment-footer">
        {unBlockBtn}
        {checkBtn}
        {resetBtn}
      </div>
    </div>
  );
}

export default Assessment;


