package shelf

import (
	"net/http"
	"strings"

	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type Book struct {
	Slug  string `json:"slug"`
	Title string `json:"title"`
	Topic string `json:"topic"`
}

var books = []Book{
	{Slug: "small-hours", Title: "Small Hours", Topic: "design"},
	{Slug: "quiet-code", Title: "Quiet Code", Topic: "go"},
	{Slug: "field-guide", Title: "Field Guide", Topic: "go"},
}

func Find(slug string) (Book, bool) {
	for _, book := range books {
		if book.Slug == slug {
			return book, true
		}
	}
	return Book{}, false
}

func ByTopic(topic string) []Book {
	matches := []Book{}
	for _, book := range books {
		if topic == "" || book.Topic == topic {
			matches = append(matches, book)
		}
	}
	return matches
}

func Index(r *web.Request) *web.Response {
	return web.JSON(ByTopic(r.URL.Query().Get("topic")))
}

func Show(r *web.Request) *web.Response {
	book, found := Find(r.PathValue("slug"))
	if !found {
		return web.Abort(http.StatusNotFound)
	}
	return web.JSON(book)
}

type Nomination struct {
	Title string `json:"title"`
}

func (f *Nomination) Rules() validation.Rules {
	return validation.For(f, rule.Field(&f.Title, rule.Required, rule.Max(80)))
}

func Preview(r *web.Request) *web.Response {
	form, err := r.Validate[Nomination]()
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]string{"preview": strings.TrimSpace(form.Title)})
}

func Page(r *web.Request) *web.Response {
	topic := r.URL.Query().Get("topic")
	return inertia.Render("Shelf", inertia.Props{"books": ByTopic(topic), "topic": topic})
}
