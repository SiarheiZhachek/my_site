from flask import Flask, render_template, request

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")



# @app.route("/")
# def home():
#     return render_template("")   # form.1html


# @app.route("/greet", methods=["POST"])
# def greet():
#     username = request.form["username"]  # Получаем данные из формы
#     return f"Привет, {username}!"


# @app.route("/")
# def home():
#     return render_template("index.html", name="Алекс")  # Подключаем HTML-шаблон


# @app.route('/')
# def home():
#     return "Hello, World!"

@app.route('/about')
def about():
    return "This is the about page."

@app.route('/contact')
def contact():
    return "This is the contact page."

if __name__ == '__main__':
    app.run(debug=True)
